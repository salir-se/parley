// Dialogs about the match on the table.
import type { ReactElement } from 'react';

import { at, cash, LEAVE, otherSide, ownSecret, WALK_AWAY } from '../../engine';
import type { LogEntry, MatchView, Side } from '../../engine';
import { Kind, SELLER } from '../../engine/codes';
import { d, useT } from '../../i18n';
import type { Translate } from '../../i18n';
import { closeDialog, openDialog, shownRecord, viewerOf } from '../game/app';
import { startPuzzle, walkAway } from '../game/match';
import type { AppState } from '../game/types';
import { watchFrom } from '../game/watching';
import { PersonArt, StackArt } from '../parts/Art';
import { Icon } from '../parts/Icon';
import { LightRules } from '../parts/Lights';
import { LimitsPanel } from '../parts/LimitsPanel';
import { OpeningScene } from '../parts/OpeningScene';
import {
  atMost,
  common,
  fullNames,
  money,
  paymentNames,
  priceLimitNames,
  riskNames,
} from '../texts/common';
import type { BySide } from '../texts/common';
import { cardLine, cardName, messageAt } from '../texts/dialogue';
import { surpriseTexts } from '../texts/results';
import { situationKind } from '../texts/situations';
import { storyTitle } from '../texts/stories';
import { priceChange } from '../texts/study';
import { Frame } from './Frame';

const text = {
  onlyYou: d({
    en: 'Only you can see these. Stay inside all three and get a signature. Get your star wish too and the deal is worth more to you.',
    sv: 'Bara du ser dem. Håll dig inom alla tre och få en underskrift. Går önskan vid stjärnan också igenom blir affären mer värd för dig.',
    ru: 'Их видите только вы. Не выходите за все три и получите подпись. Если исполнится и желание со звездой, сделка станет выгоднее.',
  }),
  foundOut: d({ en: 'What you found out', sv: 'Det här vet du', ru: 'Что вы узнали' }),
  spotted: d({
    en: 'Cards you spotted',
    sv: 'Kort du har sett',
    ru: 'Карты, которые вы подсмотрели',
  }),
  wishesFor: d({ en: 'Wishes for', sv: 'Önskar', ru: 'Желание' }),
  toFindClue: d({
    en: ' to find a new clue. Often you’ll spot one of their cards too.',
    sv: ' för att få en ny ledtråd. Ofta ser du ett av motspelarens kort också.',
    ru: ', чтобы получить подсказку. Часто удаётся подсмотреть и карту соперника.',
  }),
  watch: d({ en: 'Watch', sv: 'Visa', ru: 'Смотреть' }),
  leaveAsFriends: d({
    en: 'Leave as friends? It’s the right move only if no price works for both of you. If one does, you both get zero.',
    sv: 'Skiljas som vänner? Det är rätt bara om inget pris passar er båda. Om det finns ett får båda noll.',
    ru: 'Расстаться друзьями? Это верно, только если ни одна цена не подходит обоим. Если подходит, у обоих ноль.',
  }),
  endGame: d({
    en: 'End this game with zero points for both sides?',
    sv: 'Avsluta med noll poäng för båda?',
    ru: 'Завершить игру с нулём очков для обеих сторон?',
  }),
  tryIt: d({ en: 'Try it', sv: 'Prova', ru: 'Попробовать' }),
  max: d({ en: 'max', sv: 'max', ru: 'максимум' }),
  puzzleStory: d({
    en: 'Trouble! Your crew was sent to another job, and Maya asks what happens if the start goes wrong. The price on the table is $71,250.',
    sv: 'Kris! Ditt folk skickades till ett annat jobb, och Maya undrar vad som händer om starten går fel. Priset på bordet är 71 250 dollar.',
    ru: 'Беда! Вашу команду забрали на другую работу, а Майя спрашивает, что будет, если запуск сорвётся. На столе цена 71 250 долларов.',
  }),
  puzzleHint: d({
    en: 'You get one turn to calm things down. After that, three turns are left to sign, counting Maya’s. Tip: look at your star card.',
    sv: 'Du har ett drag på dig att lugna läget. Sedan återstår tre drag för att skriva på, Mayas inräknade. Tips: titta på ditt stjärnkort.',
    ru: 'У вас один ход, чтобы всех успокоить. Потом останется три хода до подписи, считая ходы Майи. Совет: посмотрите на карту со звездой.',
  }),
  playAsSeller: d({ en: 'Play as seller', sv: 'Spela som säljare', ru: 'Играть за продавца' }),
};
const playForClues: BySide = [
  d({
    en: 'Play Ask or Benefit',
    sv: 'Spela Fråga eller Nytta',
    ru: 'Сыграйте «Вопрос» или «Пользу»',
  }),
  d({
    en: 'Play Needs or Costs',
    sv: 'Spela Behov eller Kostnader',
    ru: 'Сыграйте «Нужды» или «Расходы»',
  }),
];

export function LimitsDialog({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const match = state.game.s;
  const side = viewerOf(state, match);
  return (
    <Frame title={t(common.secretLimits)}>
      <LimitsPanel match={match} side={side} isOwn={!match.over} />
      <p>{t(text.onlyYou)}</p>
      <details>
        <summary>{t(common.story)}</summary>
        <OpeningScene match={match} side={side} />
      </details>
      <button data-act="help" className="secondary" onClick={() => openDialog({ kind: 'guide' })}>
        {t(common.howToPlay)}
      </button>
    </Frame>
  );
}
export function StoryDialog({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const match = shownRecord(state).s;
  return (
    <Frame title={storyTitle(t, match.c)}>
      <OpeningScene match={match} />
    </Frame>
  );
}

/** The four facts about the other side, in the order of the clue numbers. */
function factTexts(t: Translate, match: MatchView, side: Side): string[] {
  const other = otherSide(side);
  const theirs = match.secret[other];
  // Online, the server sends only the facts the player has found.
  const { facts = [] } = ownSecret(match, side);
  const priceLimit = theirs?.money ?? facts[0] ?? 0;
  const wish = theirs?.priority ?? facts[1] ?? 0;
  const riskLimit = theirs?.risk ?? facts[2] ?? 0;
  const bonusRound = theirs?.by ?? facts[3] ?? 0;
  return [
    `${t(priceLimitNames[other])} · ${money(t, cash(match, priceLimit))}`,
    `${t(text.wishesFor)} · ${t(at(paymentNames, wish))}`,
    `${t(riskNames[other])} · ${atMost(t, riskLimit)}`,
    `${t(common.bonusTime)} ${bonusRound}`,
  ];
}
export function CluesDialog({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const match = state.game.s;
  const side = viewerOf(state, match);
  const other = otherSide(side);
  const { intel, reveals } = ownSecret(match, side);
  const facts = factTexts(t, match, side);
  return (
    <Frame title={t(common.clues)}>
      <p>
        {t(text.foundOut)} · {intel.length}/4
      </p>
      {intel.map((clue) => (
        <article key={clue}>
          <Icon name="check" size={16} /> {at(facts, clue)}
        </article>
      ))}
      <h3>{t(text.spotted)}</h3>
      {reveals.length === 0 && '—'}
      {reveals.map((card) => (
        <article key={card}>
          {cardName(t, other, card)}
          <p>{cardLine(t, match, other, { id: card, rate: match.rate, term: match.term })}</p>
        </article>
      ))}
      <p>
        {t(playForClues[side])}
        {t(text.toFindClue)}
      </p>
    </Frame>
  );
}

function ChatLine({ match, entry, turn }: ChatLineProps): ReactElement {
  const { t } = useT();
  const { i: side, id, kind, event, after } = entry;
  return (
    <>
      <article className={`chatLine seat${side}`}>
        <div>
          <PersonArt side={side} />
        </div>
        <div>
          <header>
            <b>{fullNames[side]}</b>
            <small>
              {turn + 1} · {cardName(t, side, id)}
            </small>
            <button data-act="seek" data-n={turn} className="gold" onClick={() => watchFrom(turn)}>
              <Icon name="play" size={13} />
              {t(text.watch)}
            </button>
          </header>
          <p>{messageAt(t, match, turn)}</p>
          {kind === Kind.price && (
            <small>
              {priceChange(t, match, entry)} · {t(at(paymentNames, after.term))}
            </small>
          )}
        </div>
      </article>
      {event > 0 && <div className="caseEvent">{t(at(surpriseTexts, event))}</div>}
    </>
  );
}
interface ChatLineProps {
  match: MatchView;
  entry: LogEntry;
  turn: number;
}
export function ChatDialog({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const match = shownRecord(state).s;
  return (
    <Frame title={t(common.chat)}>
      <h3>{storyTitle(t, match.c)}</h3>
      <OpeningScene match={match} />
      <div className="chatLog">
        {match.log.map((entry, turn) => (
          <ChatLine key={turn} match={match} entry={entry} turn={turn} />
        ))}
      </div>
    </Frame>
  );
}

export function LeaveDialog({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const match = state.game.s;
  const leave = cardName(t, viewerOf(state, match), WALK_AWAY);
  const canBeRight = match.story && situationKind(match.c) === LEAVE;
  return (
    <Frame title={leave}>
      <p>{t(canBeRight ? text.leaveAsFriends : text.endGame)}</p>
      <button data-act="quit" className="primary" onClick={walkAway}>
        {leave}
      </button>
    </Frame>
  );
}

const planHelp = {
  chess: d({
    en: 'Think like a chess player',
    sv: 'Tänk som en schackspelare',
    ru: 'Думайте как шахматист',
  }),
  pick: d({
    en: '1 · Pick what you’d say',
    sv: '1 · Välj vad du skulle säga',
    ru: '1 · Выберите, что сказать',
  }),
  gut: d({
    en: 'Trust your gut first. The scores show up after your pick.',
    sv: 'Lita på magkänslan först. Poängen syns när du har valt.',
    ru: 'Сначала доверьтесь чутью. Очки появятся после выбора.',
  }),
  scores: d({ en: '2 · Read the scores', sv: '2 · Läs poängen', ru: '2 · Посмотрите на очки' }),
  number: d({
    en: 'The number is how many points out of 100 you can expect that way. Green is great, yellow is okay, red is a trap.',
    sv: 'Siffran visar hur många poäng av 100 du kan vänta dig den vägen. Grönt är toppen, gult är okej, rött är en fälla.',
    ru: 'Число — сколько очков из 100 можно ждать на этом пути. Зелёный — отлично, жёлтый — нормально, красный — ловушка.',
  }),
  follow: d({ en: '3 · Follow a branch', sv: '3 · Följ en gren', ru: '3 · Идите по ветке' }),
  isItRight: d({ en: 'Is it always right?', sv: 'Stämmer det alltid?', ru: 'Это всегда верно?' }),
};
// By the side of the person who answers.
const ifISay: BySide = [
  d({
    en: '“If I say this, Alex says that, and then I say…” The tree shows your next three turns and Alex’s most likely answers in between.',
    sv: '”Om jag säger det här, säger Alex det där, och sen säger jag…” Trädet visar dina tre nästa drag och de troligaste svaren däremellan.',
    ru: '«Если я скажу это, Алекс ответит то, и тогда я скажу…» Дерево показывает три ваших хода и самые вероятные ответы между ними.',
  }),
  d({
    en: '“If I say this, Maya says that, and then I say…” The tree shows your next three turns and Maya’s most likely answers in between.',
    sv: '”Om jag säger det här, säger Maya det där, och sen säger jag…” Trädet visar dina tre nästa drag och de troligaste svaren däremellan.',
    ru: '«Если я скажу это, Майя ответит то, и тогда я скажу…» Дерево показывает три ваших хода и самые вероятные ответы между ними.',
  }),
];
const tapAnyCard: BySide = [
  d({
    en: 'Tap any card to see what comes next. The % on Alex’s cards tells you how likely that answer is.',
    sv: 'Tryck på ett kort för att se vad som händer sen. Procenten på Alex kort visar hur troligt svaret är.',
    ru: 'Нажмите на любую карту и увидите, что будет дальше. Процент на картах собеседника — вероятность такого ответа.',
  }),
  d({
    en: 'Tap any card to see what comes next. The % on Maya’s cards tells you how likely that answer is.',
    sv: 'Tryck på ett kort för att se vad som händer sen. Procenten på Mayas kort visar hur troligt svaret är.',
    ru: 'Нажмите на любую карту и увидите, что будет дальше. Процент на картах собеседника — вероятность такого ответа.',
  }),
];
const notAlwaysRight: BySide = [
  d({
    en: 'No. The game tries hundreds of possible talks and guesses the cards you can’t see. The real Alex can still surprise you.',
    sv: 'Nej. Spelet provar hundratals möjliga samtal och gissar korten du inte ser. Den riktiga Alex kan ändå överraska dig.',
    ru: 'Нет. Игра проверяет сотни возможных разговоров и угадывает карты, которых вы не видите. В настоящей игре вас всё равно могут удивить.',
  }),
  d({
    en: 'No. The game tries hundreds of possible talks and guesses the cards you can’t see. The real Maya can still surprise you.',
    sv: 'Nej. Spelet provar hundratals möjliga samtal och gissar korten du inte ser. Den riktiga Maya kan ändå överraska dig.',
    ru: 'Нет. Игра проверяет сотни возможных разговоров и угадывает карты, которых вы не видите. В настоящей игре вас всё равно могут удивить.',
  }),
];
export function PlanHelpDialog({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const other = otherSide(viewerOf(state, state.game.s));
  const rules = [
    [t(planHelp.chess), t(ifISay[other])],
    [t(planHelp.pick), t(planHelp.gut)],
    [t(planHelp.scores), t(planHelp.number)],
    [t(planHelp.follow), t(tapAnyCard[other])],
    [t(common.fourLights), <LightRules key="lights" />],
    [t(planHelp.isItRight), t(notAlwaysRight[other])],
  ];
  return (
    <Frame title={t(common.whatIf)}>
      <div className="mapRules">
        {rules.map(([heading, words], k) => [
          <h3 key={`heading ${k}`}>{heading}</h3>,
          <p key={`words ${k}`}>{words}</p>,
        ])}
        <button data-act="dismiss" className="primary" onClick={closeDialog}>
          {t(text.tryIt)}
        </button>
      </div>
    </Frame>
  );
}

const PUZZLE_RISK = 76;
const PUZZLE_LIMIT = 62;
export function PuzzleDialog(): ReactElement {
  const { t } = useT();
  return (
    <Frame title={t(common.puzzle)}>
      <div className="rescueArt">
        <StackArt side={SELLER} stack={Kind.proof} />
      </div>
      <p>{t(text.puzzleStory)}</p>
      <div className="warning">
        {t(riskNames[SELLER])} <b>{PUZZLE_RISK}</b> · {t(text.max)} {PUZZLE_LIMIT}
      </div>
      <p>{t(text.puzzleHint)}</p>
      <button data-act="rescue" className="primary" onClick={startPuzzle}>
        <Icon name="play" size={16} />
        {t(text.playAsSeller)}
      </button>
    </Frame>
  );
}
