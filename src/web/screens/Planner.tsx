// What if? The player plans the next turns, and nothing is played.
import { useEffect } from 'react';
import type { ReactElement } from 'react';

import { at, canAgree, ownSecret, SIGN, visible, which } from '../../engine';
import type { MatchView, PlanNode, Reaction, Side } from '../../engine';
import { BUYER, Clue, Kind, Light, Reply } from '../../engine/codes';
import { d, useT } from '../../i18n';
import type { Text, Translate } from '../../i18n';
import { app, currentChoice, openDialog, viewerOf } from '../game/app';
import { chooseReply } from '../game/match';
import { bestOf, growTree, isAnswer, openLevels } from '../game/plan';
import type { Plan } from '../game/plan';
import {
  currentPlan,
  planKey,
  plannedOpening,
  showBestLine,
  showTree,
  usePlannedCard as takePlannedCard,
} from '../game/planning';
import type { AppState, Draft } from '../game/types';
import { Icon } from '../parts/Icon';
import { LightRules } from '../parts/Lights';
import { PricePicker, TermsPicker } from '../parts/OfferPickers';
import { common, firstNames, replyNames } from '../texts/common';
import type { BySide } from '../texts/common';
import { cardLine, lastMessage } from '../texts/dialogue';
import { optionName, PlanTree, sideAt } from './PlanTree';

const text = {
  heading: d({
    en: 'Plan your next moves',
    sv: 'Planera dina nästa drag',
    ru: 'Спланируйте следующие ходы',
  }),
  howDoesItWork: d({
    en: 'How does this work?',
    sv: 'Hur funkar det här?',
    ru: 'Как это работает?',
  }),
  yourReply: d({ en: 'Your reply', sv: 'Ditt svar', ru: 'Ваш ответ' }),
  nothingFits: d({
    en: 'You know enough. No price fits both of you, so walking away is the smart move.',
    sv: 'Du vet tillräckligt. Inget pris passar er båda, så det smarta är att gå.',
    ru: 'Вы знаете достаточно. Ни одна цена не подходит обоим, так что разумнее уйти.',
  }),
  bestLine: d({ en: 'Show the best line', sv: 'Visa bästa vägen', ru: 'Показать лучший путь' }),
  goAndSign: d({ en: 'Go and sign', sv: 'Gå och skriv på', ru: 'К подписанию' }),
  useCard: d({ en: 'Use this card', sv: 'Ta det här kortet', ru: 'Взять эту карту' }),
  whatWouldYouSay: d({
    en: 'What would you say?',
    sv: 'Vad skulle du säga?',
    ru: 'Что бы вы сказали?',
  }),
  pickCard: d({
    en: 'Pick a card. Then you’ll see how each choice could end.',
    sv: 'Välj ett kort. Sedan ser du hur varje val kan sluta.',
    ru: 'Выберите карту. Потом увидите, чем может кончиться каждый выбор.',
  }),
  playingItOut: d({ en: 'Playing it out…', sv: 'Spelar igenom…', ru: 'Проигрываем варианты…' }),
  greatChoice: d({
    en: 'Great choice: about {{points}} points.',
    sv: 'Bra val: ungefär {{points}} poäng.',
    ru: 'Отличный выбор: около {{points}} очков.',
  }),
  redLight: d({
    en: 'Watch out, a light turns red here.',
    sv: 'Se upp, en lampa blir röd här.',
    ru: 'Осторожно, здесь загорается красный огонёк.',
  }),
  points: d({
    en: 'About {{points}} points.',
    sv: 'Ungefär {{points}} poäng.',
    ru: 'Около {{points}} очков.',
  }),
  getsYou: d({ en: 'gets you {{points}}.', sv: 'ger {{points}}.', ru: 'даст {{points}}.' }),
};
/** By the side that answers. */
const answerOdds: BySide<Odds> = [
  d({
    en: 'That’s the answer about {{share}} times in 100. Play well from here and you can expect {{points}} points.',
    sv: 'Så svarar Alex ungefär {{share}} gånger av 100. Spelar du bra härifrån kan du vänta dig {{points}} poäng.',
    ru: 'Так отвечают примерно {{share}} раз из 100. Если дальше играть хорошо, можно ждать {{points}} очков.',
  }),
  d({
    en: 'That’s the answer about {{share}} times in 100. Play well from here and you can expect {{points}} points.',
    sv: 'Så svarar Maya ungefär {{share}} gånger av 100. Spelar du bra härifrån kan du vänta dig {{points}} poäng.',
    ru: 'Так отвечают примерно {{share}} раз из 100. Если дальше играть хорошо, можно ждать {{points}} очков.',
  }),
];
type Odds = Parameters<Translate>[0];

/** The player knows the other side's price limit, and it leaves no room for a deal. */
function knowsNothingFits(match: MatchView, side: Side): boolean {
  const { intel, money: mine } = ownSecret(match, side);
  const theirs = ownSecret(visible(match, side), side).facts?.[Clue.price];
  if (!intel.includes(Clue.price) || theirs === null || theirs === undefined) {
    return false;
  }
  return !(side === BUYER ? canAgree(theirs, mine) : canAgree(mine, theirs));
}

/** The planner does not choose a price for later turns, so the example line uses a likely one. */
const LIKELY_PRICE: BySide<number> = [95, 90];
interface PlannedLine {
  match: MatchView;
  side: Side;
  draft: Draft;
  level: number;
  card: number;
}
function plannedLine(t: Translate, { match, side, draft, level, card }: PlannedLine): string {
  const talker = sideAt(side, level);
  const isPrice = which(card) === Kind.price;
  const later = isPrice
    ? { rate: LIKELY_PRICE[talker], term: ownSecret(match, side).priority }
    : { rate: 90, term: match.term };
  const offer = level === 0 ? { rate: draft.rate, term: isPrice ? draft.term : match.term } : later;
  return cardLine(t, match, talker, { id: card, ...offer });
}

/** Two points more or less is noise in the estimate. */
const CLOSE_ENOUGH = 2;
interface ChoiceVerdictProps {
  option: PlanNode;
  best: PlanNode;
  side: Side;
}
function ChoiceVerdict({ option, best, side }: ChoiceVerdictProps): ReactElement {
  const { t } = useT();
  if (option.v >= best.v - CLOSE_ENOUGH) {
    return <strong>{t(text.greatChoice, { points: option.v })}</strong>;
  }
  return (
    <>
      {t(text.points, { points: option.v })} <strong>{optionName(t, side, best.k)}</strong>{' '}
      {t(text.getsYou, { points: best.v })}
    </>
  );
}

interface VerdictProps {
  match: MatchView;
  side: Side;
  draft: Draft;
  plan: Plan;
}
/** What the open card of the tree means, in words. */
function Verdict({ match, side, draft, plan }: VerdictProps): ReactElement {
  const { t } = useT();
  if (plan.guess === null) {
    return (
      <>
        <strong>{t(text.whatWouldYouSay)}</strong> {t(text.pickCard)}
      </>
    );
  }
  if (!plan.tree) {
    return <strong>{t(text.playingItOut)}</strong>;
  }
  const levels = openLevels(plan.tree, plan.path);
  const level = Math.min(plan.focus, levels.length - 1);
  const options = at(levels, level);
  const option = at(options, at(plan.path, level));
  const talker = sideAt(side, level);
  const line = plannedLine(t, { match, side, draft, level, card: option.id });
  const share = Math.round(100 * (option.share ?? 0));
  return (
    <>
      <b>
        {t(common.turn)} {level + 1} · {isAnswer(level) ? firstNames[talker] : t(common.you)}.
      </b>{' '}
      “{line}”{' '}
      {isAnswer(level) ? (
        t(answerOdds[talker], { share, points: option.v })
      ) : (
        <>
          <ChoiceVerdict option={option} best={at(options, bestOf(options))} side={side} />
          {option.lights.includes(Light.trouble) && ` ${t(text.redLight)}`}
        </>
      )}
    </>
  );
}

/** Works out the tree while the screen is open. It takes a second or two. */
function useGrowingTree(state: AppState, side: Side, isMissing: boolean): void {
  const key = planKey(state);
  useEffect(() => {
    if (!isMissing) {
      return undefined;
    }
    // The key holds everything the tree depends on, so the state is read once, here.
    const { game, draft } = app.get();
    const match = game.s;
    const { card } = currentChoice(draft, match, side);
    const reply: Reaction = match.log.length > 0 ? draft.reply : Reply.none;
    const first = { id: card, rx: reply, rate: draft.rate, term: draft.term };
    return growTree(match, side, first, (tree) => showTree(key, tree));
  }, [key, side, isMissing]);
}

const REPLIES: readonly { reply: Reaction; name: Text }[] = replyNames.map((name, k) => ({
  reply: k as Reaction,
  name,
}));

export function Planner({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const { game, draft } = state;
  const match = game.s;
  const side = viewerOf(state, match);
  const plan = currentPlan(state);
  useGrowingTree(state, side, plan.tree === null);

  const opening = plannedOpening(plan);
  const canSign = Boolean(match.canAccept);
  return (
    <section className="planpane forecast">
      <div className="planhead flex line">
        <h2>{t(text.heading)}</h2>
        <button
          data-act="forecastHelp"
          className="gold"
          onClick={() => openDialog({ kind: 'planHelp' })}
        >
          <Icon name="help" size={16} />
          {t(text.howDoesItWork)}
        </button>
      </div>
      <p className="planSaid">
        {firstNames[sideAt(side, 1)]}: <q>{lastMessage(t, match)}</q>
      </p>
      {knowsNothingFits(match, side) && (
        <div className="planVerdict">
          <strong>{t(text.nothingFits)}</strong>
        </div>
      )}
      {match.log.length > 0 && !canSign && (
        <div className="planReply">
          <b>{t(text.yourReply)}</b>
          {REPLIES.map(({ reply, name }) => (
            <button
              key={reply}
              data-act="planRx"
              data-n={reply}
              className="option"
              aria-pressed={draft.reply === reply}
              onClick={() => chooseReply(reply)}
            >
              {t(name)}
            </button>
          ))}
        </div>
      )}
      <PlanTree match={match} side={side} plan={plan} />
      <div className="planVerdict" role="status">
        <Verdict match={match} side={side} draft={draft} plan={plan} />
      </div>
      {opening?.stack === Kind.price && (
        <div className="terms flex">
          <PricePicker match={match} draft={draft} label={t(common.pricePerYear)} />
          <TermsPicker draft={draft} />
        </div>
      )}
      <div className="planEnd">
        <div>
          <LightRules />
        </div>
        <div className="planGo">
          {opening && plan.tree && (
            <button data-act="bestLine" className="secondary" onClick={showBestLine}>
              <Icon name="star" size={15} />
              {t(text.bestLine)}
            </button>
          )}
          <button
            data-act="newPlan"
            className="primary"
            disabled={!opening}
            onClick={takePlannedCard}
          >
            {t(opening?.stack === SIGN ? text.goAndSign : text.useCard)}
          </button>
        </div>
      </div>
    </section>
  );
}
