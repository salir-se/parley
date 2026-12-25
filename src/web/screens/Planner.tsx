// What if? The player plans the next turns, and nothing is played.
import { useEffect } from 'react';
import type { ReactElement } from 'react';

import { cx } from '#css';
import { buttonLook, layoutRow, optionButton } from '#recipes';
import { at, canAgree, ownSecret, SIGN, visible, which } from '#engine';
import type { MatchView, PlanNode, Reaction, Side } from '#engine';
import { BUYER, Clue, Kind, Light, Reply } from '#engine/codes';
import { useT } from '#i18n';
import type { Translate } from '#i18n';
import { app, currentChoice, openDialog, viewerOf } from '@/game/app';
import { chooseReply } from '@/game/match';
import { bestOf, growTree, isAnswer, openLevels } from '@/game/plan';
import type { Plan } from '@/game/plan';
import {
  currentPlan,
  planKey,
  plannedOpening,
  showBestLine,
  showTree,
  usePlannedCard as takePlannedCard,
} from '@/game/planning';
import type { AppState, Draft } from '@/game/types';
import { Icon } from '@/parts/Icon';
import { LightRules } from '@/parts/Lights';
import { PricePicker, TermsPicker } from '@/parts/OfferPickers';
import { common, firstNames } from '@/texts/common';
import { cardLine, lastMessage } from '@/texts/dialogue';
import { optionName, PlanTree, sideAt } from './PlanTree';
import { text, answerOdds, LIKELY_PRICE, CLOSE_ENOUGH, REPLIES } from './Planner.config';
import * as styles from './Planner.styles';

/** The player knows the other side's price limit, and it leaves no room for a deal. */
function knowsNothingFits(match: MatchView, side: Side): boolean {
  const { intel, money: mine } = ownSecret(match, side);
  const theirs = ownSecret(visible(match, side), side).facts?.[Clue.price];
  if (!intel.includes(Clue.price) || theirs === null || theirs === undefined) {
    return false;
  }
  return !(side === BUYER ? canAgree(theirs, mine) : canAgree(mine, theirs));
}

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
    <section className={styles.pane}>
      <div className={cx(layoutRow({ isSpread: true }), styles.head)}>
        <h2 className={styles.heading}>{t(text.heading)}</h2>
        <button
          data-act="forecastHelp"
          className={cx(buttonLook({ look: 'text' }), styles.helpButton)}
          onClick={() => openDialog({ kind: 'planHelp' })}
        >
          <Icon name="help" size={16} />
          {t(text.howDoesItWork)}
        </button>
      </div>
      <p className={styles.said}>
        {firstNames[sideAt(side, 1)]}: <q className={styles.quote}>{lastMessage(t, match)}</q>
      </p>
      {knowsNothingFits(match, side) && (
        <div className={styles.verdict}>
          <strong>{t(text.nothingFits)}</strong>
        </div>
      )}
      {match.log.length > 0 && !canSign && (
        <div className={styles.replies}>
          <b className={styles.repliesLabel}>{t(text.yourReply)}</b>
          {REPLIES.map(({ reply, name }) => (
            <button
              key={reply}
              data-act="planRx"
              data-n={reply}
              className={cx(optionButton(), styles.reply)}
              aria-pressed={draft.reply === reply}
              onClick={() => chooseReply(reply)}
            >
              {t(name)}
            </button>
          ))}
        </div>
      )}
      <PlanTree match={match} side={side} plan={plan} />
      <div className={styles.verdict} role="status">
        <Verdict match={match} side={side} draft={draft} plan={plan} />
      </div>
      {opening?.stack === Kind.price && (
        <div className={cx(layoutRow(), styles.terms)}>
          <PricePicker match={match} draft={draft} label={t(common.pricePerYear)} />
          <TermsPicker draft={draft} />
        </div>
      )}
      <div className={styles.end}>
        <div className={styles.lightRules}>
          <LightRules />
        </div>
        <div className={styles.actions}>
          {opening && plan.tree && (
            <button
              data-act="bestLine"
              className={cx(buttonLook({ look: 'secondary' }), styles.action)}
              onClick={showBestLine}
            >
              <Icon name="star" size={15} />
              {t(text.bestLine)}
            </button>
          )}
          <button
            data-act="newPlan"
            className={cx(buttonLook({ look: 'primary' }), styles.action)}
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
