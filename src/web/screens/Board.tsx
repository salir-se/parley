// The negotiating table: what was said, what changed, and the player's choices.
import type { ReactElement, ReactNode } from 'react';

import { ACCEPT, canSignNow, cash, gates, otherSide, ruleOf, SIDES, visible } from '../../engine';
import { at } from '../../engine';
import type { Blocker, LogEntry, MatchView, Side } from '../../engine';
import { BUYER, Kind, SELLER } from '../../engine/codes';
import { d, useT } from '../../i18n';
import type { Text } from '../../i18n';
import { viewerOf } from '../game/app';
import { sign } from '../game/match';
import { Mode } from '../game/modes';
import type { AppState } from '../game/types';
import { Portrait } from '../parts/Art';
import { Icon } from '../parts/Icon';
import { effectWords, luckLine } from '../texts/card-notes';
import {
  common,
  firstNames,
  fullNames,
  money,
  paymentNames,
  riskNames,
  sideNames,
} from '../texts/common';
import type { BySide } from '../texts/common';
import { cardName, lastMessage, wordsBefore } from '../texts/dialogue';
import { surpriseTexts } from '../texts/results';
import { situationOf } from '../texts/situations';
import { annualSavings, firstStory, storyFacts } from '../texts/stories';
import { TurnChoices } from './TurnChoices';

const text = {
  ai: d({ en: 'AI', sv: 'AI', ru: 'ИИ' }),
  testResult: d({ en: 'Test result', sv: 'Testresultat', ru: 'Итог теста' }),
  trickCaughtUp: d({
    en: 'the trick caught up.',
    sv: 'tricket slog tillbaka.',
    ru: 'уловка аукнулась.',
  }),
  drewCard: d({
    en: 'You drew a new card',
    sv: 'Du drog ett nytt kort',
    ru: 'Вы взяли новую карту',
  }),
  riskTooHigh: d({
    en: 'Your risk is too high. You’ll get one turn to fix it.',
    sv: 'Din risk är för hög. Du får ett drag på dig att fixa det.',
    ru: 'Ваш риск слишком высок. У вас будет один ход, чтобы это исправить.',
  }),
  lastChance: d({
    en: 'Too risky! Get your risk down to {{limit}} or less this turn, or the deal is off.',
    sv: 'För riskabelt! Få ner din risk till {{limit}} eller lägre i det här draget, annars spricker affären.',
    ru: 'Слишком рискованно! Снизьте свой риск до {{limit}} или ниже этим ходом, иначе сделка сорвётся.',
  }),
  cutYourRisk: d({
    en: 'Cut your risk by at least 14 this turn. Then find a price Maya can pay.',
    sv: 'Sänk din risk med minst 14 i det här draget. Hitta sedan ett pris som Maya har råd med.',
    ru: 'Снизьте свой риск минимум на 14 этим ходом. Потом найдите цену, которая по карману Майе.',
  }),
  cantSign: d({
    en: 'You can’t sign yet. Sort out: ',
    sv: 'Det går inte att skriva på än. Lös först: ',
    ru: 'Подписать пока нельзя. Сначала решите: ',
  }),
  theirProblem: d({
    en: 'something on the other side. Ask what’s wrong',
    sv: 'något hos motparten. Fråga vad som är fel',
    ru: 'что-то смущает другую сторону. Спросите, что не так',
  }),
  lastTurn: d({
    en: 'This is the last turn, and there’s nothing to sign. Next time, ask a little earlier.',
    sv: 'Det här är sista draget och det finns inget att skriva på. Fråga lite tidigare nästa gång.',
    ru: 'Это последний ход, а подписывать нечего. В следующий раз попросите подпись чуть раньше.',
  }),
  waitingFor: d({ en: 'Waiting for', sv: 'Väntar på', ru: 'Ожидаем' }),
};
const aboutToGiveUp: BySide = [
  d({
    en: 'Alex is about to give up. Help bring that risk down.',
    sv: 'Alex är på väg att ge upp. Hjälp till att sänka risken.',
    ru: 'Алекс вот-вот откажется. Помогите снизить риск.',
  }),
  d({
    en: 'Maya is about to give up. Help bring that risk down.',
    sv: 'Maya är på väg att ge upp. Hjälp till att sänka risken.',
    ru: 'Майя вот-вот откажется. Помогите снизить риск.',
  }),
];

export function Warning({ children }: { children: ReactNode }): ReactElement {
  return <div className="warning">{children}</div>;
}

const goalsOfFirstStories: BySide = [
  d({
    en: 'Show why it’s worth the price.',
    sv: 'Visa varför det är värt priset.',
    ru: 'Показать, что это стоит своих денег.',
  }),
  d({
    en: 'Make sure it works and you can afford it.',
    sv: 'Se till att det funkar och att ni har råd.',
    ru: 'Убедиться, что всё работает и денег хватит.',
  }),
];
const showWorth = d({
  en: 'Show how this could be worth {{value}} a year.',
  sv: 'Visa hur det kan bli värt {{value}} per år.',
  ru: 'Покажите, откуда возьмётся выгода в {{value}} за год.',
});
const worksForEveryone = d({
  en: 'Make sure it works for everyone and fits your budget.',
  sv: 'Se till att det fungerar för alla och ryms i budgeten.',
  ru: 'Проверьте, что это сработает для всех и денег хватит.',
});
function Party({ match, side, tag }: { match: MatchView; side: Side; tag: string }): ReactElement {
  const { t } = useT();
  const goal = (): string => {
    if (firstStory(match.c)) {
      return t(goalsOfFirstStories[side]);
    }
    return side === SELLER
      ? t(showWorth, { value: money(t, annualSavings(match.c)) })
      : t(worksForEveryone);
  };
  return (
    <>
      <Portrait side={side} />
      <div>
        <div className="seatTag">
          {t(sideNames[side])}
          {tag && ` · ${tag}`}
        </div>
        <h2>{fullNames[side]}</h2>
        <p>{goal()}</p>
      </div>
    </>
  );
}

interface SceneProps {
  match: MatchView;
  side: Side;
  /** Whether the other side is the computer. */
  isAgainstComputer: boolean;
}
export function Scene({ match, side, isAgainstComputer }: SceneProps): ReactElement {
  const { t } = useT();
  const latest = match.log.at(-1);
  const speaker = latest?.i ?? BUYER;
  const party = (k: Side): ReactElement => {
    const otherTag = isAgainstComputer ? t(text.ai) : '';
    return (
      <div className={`party flex ${k === side ? 'isYou' : ''}`}>
        <Party match={match} side={k} tag={k === side ? t(common.you) : otherTag} />
      </div>
    );
  };
  return (
    <section className="scene">
      {party(SELLER)}
      <div className="exchange">
        {latest && (
          <div className="lastWords">
            <b>{firstNames[otherSide(speaker)]}</b> “{wordsBefore(t, match)}”
          </div>
        )}
        <div className="seatTag">
          {fullNames[speaker]} · {latest ? cardName(t, latest.i, latest.id) : t(common.firstWords)}
        </div>
        <blockquote>“{lastMessage(t, match)}”</blockquote>
        <div className="metric">
          {match.story && (
            <>
              <b>{t(situationOf(match.c).name)}</b> ·{' '}
            </>
          )}
          {!firstStory(match.c) && `${t(text.testResult)} · `}
          {storyFacts(t, match.c)}
        </div>
      </div>
      {party(BUYER)}
    </section>
  );
}

interface NoteProps {
  tone: 'good' | 'bad';
  sign: string;
  title: string;
  children: ReactNode;
}
function Note({ tone, sign: mark, title, children }: NoteProps): ReactElement {
  return (
    <div className={`luckNote ${tone}`}>
      <i>{mark}</i>
      <span>
        <b>{title}</b> {children}
      </span>
    </div>
  );
}
/** Tells both players how a luck card turned out, and when an old trick catches up. */
export function LuckNotes({ match, entry }: { match: MatchView; entry: LogEntry }): ReactNode {
  const { t } = useT();
  const { i: side, id, luck, late = [] } = entry;
  const rule = match.cards ? ruleOf(side, id) : null;
  const hasWon = luck === 1;
  return (
    <>
      {rule?.luck && luck !== undefined && (
        <Note
          tone={hasWon ? 'good' : 'bad'}
          sign={hasWon ? '☀' : '☁'}
          title={`${cardName(t, side, id)}: ${luckLine(t, side, id, hasWon)}`}
        >
          {effectWords(t, side, rule.luck[hasWon ? 1 : 2])}
        </Note>
      )}
      {late.map((trick) => (
        <Note
          key={trick}
          tone="bad"
          sign="↩"
          title={`${cardName(t, side, trick)}: ${t(text.trickCaughtUp)}`}
        >
          {effectWords(t, side, ruleOf(side, trick)?.later ?? {})}
        </Note>
      ))}
    </>
  );
}

/** Only the player in trouble may see the exact limit. */
function CrisisWarning({ match, side, inTrouble }: SideInTrouble): ReactElement {
  const { t } = useT();
  const words = (): string => {
    if (inTrouble !== side) {
      return t(aboutToGiveUp[inTrouble]);
    }
    return match.turn === side
      ? t(text.lastChance, { limit: match.secret[side]?.risk ?? 0 })
      : t(text.riskTooHigh);
  };
  return <Warning>{words()}</Warning>;
}
interface SideInTrouble {
  match: MatchView;
  side: Side;
  inTrouble: Side;
}

/** The rescue puzzle starts at this turn, and its own advice replaces the usual news. */
const PUZZLE_START = 4;
function News({ match, side }: { match: MatchView; side: Side }): ReactElement {
  const { t } = useT();
  const { log, challenge, crisis, turn } = match;
  if (challenge && log.length === PUZZLE_START) {
    return (
      <Warning>
        <Icon name="star" size={14} /> {t(common.puzzle)} · {t(text.cutYourRisk)}
      </Warning>
    );
  }
  const event = log.at(-1)?.event ?? 0;
  const newCard = match.secret[side]?.fresh ?? null;
  return (
    <>
      {event > 0 && <Warning>{t(at(surpriseTexts, event))}</Warning>}
      {log.slice(-2).map((entry, k) => (
        <LuckNotes key={k} match={match} entry={entry} />
      ))}
      {newCard !== null && turn === side && log.length > 1 && (
        <div className="drew">
          <Icon name="cards" size={16} /> {t(text.drewCard)}: <b>{cardName(t, side, newCard)}</b>
        </div>
      )}
      {SIDES.filter((k) => crisis[k]).map((k) => (
        <CrisisWarning key={k} match={match} side={side} inTrouble={k} />
      ))}
    </>
  );
}

const thePrice = d({ en: 'the price', sv: 'priset', ru: 'цена' });
const blockerNames: Readonly<Record<Blocker, Text>> = {
  proof: d({ en: 'proof', sv: 'bevis', ru: 'факты' }),
  offer: d({ en: 'a price', sv: 'ett pris', ru: 'цена' }),
  budget: thePrice,
  floor: thePrice,
  security: riskNames[BUYER],
  delivery: riskNames[SELLER],
  trust: d({ en: 'trust', sv: 'förtroendet', ru: 'доверие' }),
};
interface SigningCallProps {
  match: MatchView;
  side: Side;
  canSign: boolean;
}
/** The other side asked for a signature: sign, or see what is still in the way. */
function SigningCall({ match, side, canSign }: SigningCallProps): ReactElement {
  const { t } = useT();
  if (canSign) {
    return (
      <div className="sign flex line">
        <b>
          {money(t, cash(match))} · {t(at(paymentNames, match.term))}
        </b>
        <button data-act="sign" className="primary" onClick={sign}>
          <Icon name="check" />
          {cardName(t, side, ACCEPT)}
        </button>
      </div>
    );
  }
  const blockers = gates(visible(match, side)).map((blocker) => t(blockerNames[blocker]));
  const problems = [...new Set(blockers)].join(', ');
  return (
    <Warning>
      {t(text.cantSign)}
      {problems || t(text.theirProblem)}.
    </Warning>
  );
}

export function Board({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const match = state.game.s;
  const side = viewerOf(state, match);
  const wasAskedToSign = match.log.at(-1)?.kind === Kind.sign;
  // Online, only the server knows both hands, so it says whether signing is possible.
  const canSign = match.canAccept ?? canSignNow(match);
  const isMyTurn = side === match.turn;
  const isLastTurn = match.log.length === 2 * match.limit - 1;
  return (
    <>
      {isLastTurn && !canSign && <Warning>{t(text.lastTurn)}</Warning>}
      <News match={match} side={side} />
      <Scene match={match} side={side} isAgainstComputer={state.game.mode === Mode.computer} />
      {wasAskedToSign && isMyTurn && <SigningCall match={match} side={side} canSign={canSign} />}
      {isMyTurn ? (
        <TurnChoices key={match.log.length} state={state} side={side} />
      ) : (
        <div className="waitingMove">
          <i />
          <i />
          <i /> {t(text.waitingFor)} {fullNames[match.turn]}…
        </div>
      )}
    </>
  );
}
