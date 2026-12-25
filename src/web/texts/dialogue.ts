// What the players say to each other. The words on each card are in card-words.ts.
import { ACCEPT, at, cash, LISTEN, SILENT, WALK_AWAY, which } from '../../engine';
import type { LogEntry, MatchView, Reaction, Side } from '../../engine';
import { BUYER, FIRST_LUCK_CARD, Kind, SELLER } from '../../engine/codes';
import { d, fill } from '../../i18n';
import type { Text, Translate } from '../../i18n';
import { wordsOf } from './card-words';
import type { StoryLine } from './card-words';
import { money, replyNames } from './common';
import type { BySide } from './common';
import { situationKind, situationOf } from './situations';
import { annualSavings, firstStory, openLine, testResult, trialGoal } from './stories';

/** Moves that are not cards. */
const actionWords: Readonly<Record<number, { name: Text; line: Text }>> = {
  [LISTEN]: {
    name: d({ en: 'Listen', sv: 'Lyssna', ru: 'Слушать' }),
    line: d({ en: 'Tell me more.', sv: 'Berätta mer.', ru: 'Расскажите подробнее.' }),
  },
  [ACCEPT]: {
    name: d({ en: 'Sign deal', sv: 'Skriv på', ru: 'Подписать' }),
    line: d({
      en: 'Deal! I’ll sign.',
      sv: 'Vi är överens! Jag skriver på.',
      ru: 'Договорились! Подписываю.',
    }),
  },
  [WALK_AWAY]: {
    name: d({ en: 'Walk away', sv: 'Avbryt', ru: 'Выйти из сделки' }),
    line: d({
      en: 'This won’t work for us. Let’s stop here.',
      sv: 'Det här passar inte oss. Vi slutar här.',
      ru: 'Нам это не подходит. Давайте на этом остановимся.',
    }),
  },
};
export const cardName = (t: Translate, side: Side, card: number): string =>
  t((actionWords[card] ?? wordsOf(side, card)).name);

const savingsText = d({
  en: 'We think it could be worth {{savings}} a year to you.',
  sv: 'Vi tror att det kan vara värt {{savings}} om året för er.',
  ru: 'По нашим расчётам, вы можете получить выгоду в {{savings}} за год.',
});
const goalText = d({
  en: 'Can we really {{goal}}?',
  sv: 'Kan vi verkligen {{goal}}?',
  ru: 'А мы точно сможем {{goal}}?',
});
/** These lines may only use facts that both players can see. */
function storyLine(t: Translate, line: StoryLine, story: number): string {
  const own = firstStory(story);
  switch (line) {
    case 'savings':
      return own ? t(own.value) : t(savingsText, { savings: money(t, annualSavings(story)) });
    case 'goal':
      return own ? t(own.goal) : t(goalText, { goal: trialGoal(t, story) });
    case 'proof':
      return own ? t(own.proof) : testResult(t, story);
  }
}

// Replies come in the order of the responses: push back, I hear you, play it safe.
// {{price}} is the price that was just named.
const repliesToPrice: BySide<readonly Text[]> = [
  [
    d({
      en: '{{price}}? What else do we get?',
      sv: '{{price}}? Vad mer får vi?',
      ru: '{{price}}? Что ещё входит в цену?',
    }),
    d({
      en: 'Let’s work with {{price}} for now.',
      sv: 'Vi räknar på {{price}} så länge.',
      ru: 'Пока будем исходить из {{price}}.',
    }),
    d({
      en: 'I need to check if we can spend {{price}}.',
      sv: 'Jag måste kolla om vi kan lägga {{price}}.',
      ru: 'Мне нужно проверить, можем ли мы потратить {{price}}.',
    }),
  ],
  [
    d({
      en: '{{price}}? I’d want something in return.',
      sv: '{{price}}? Då vill jag ha något i utbyte.',
      ru: '{{price}}? Тогда и вы пойдите нам навстречу.',
    }),
    d({
      en: 'Let’s see if {{price}} works.',
      sv: 'Vi ser om {{price}} fungerar.',
      ru: 'Посмотрим, подойдёт ли {{price}}.',
    }),
    d({
      en: 'I can’t promise {{price}} yet.',
      sv: 'Jag kan inte lova {{price}} än.',
      ru: 'Пока не могу обещать {{price}}.',
    }),
  ],
];
const repliesToSigning: readonly Text[] = [
  d({
    en: 'I want one more thing first.',
    sv: 'Jag vill ha en sak till först.',
    ru: 'Сначала ещё одно условие.',
  }),
  d({
    en: 'We’re close. Let’s check one thing.',
    sv: 'Vi är nära. Vi kollar en sak.',
    ru: 'Мы почти договорились. Уточним одну вещь.',
  }),
  d({
    en: 'I need to be sure before I sign.',
    sv: 'Jag måste vara säker innan jag skriver på.',
    ru: 'Перед подписью хочу всё проверить.',
  }),
];
const repliesToSilence: readonly Text[] = [
  d({
    en: 'What’s the real reason?',
    sv: 'Vad är den riktiga anledningen?',
    ru: 'А в чём настоящая причина?',
  }),
  d({
    en: 'Sure, take your time.',
    sv: 'Visst, ta den tid du behöver.',
    ru: 'Конечно, не торопитесь.',
  }),
  d({
    en: 'No rush. Let’s keep it simple.',
    sv: 'Ingen brådska. Vi håller det enkelt.',
    ru: 'Никакой спешки. Давайте попроще.',
  }),
];
const otherReplies: readonly Text[] = [
  d({ en: 'Here’s what I want.', sv: 'Det här vill jag.', ru: 'Вот чего я хочу.' }),
  d({ en: 'Here’s my idea.', sv: 'Jag har en idé.', ru: 'У меня есть идея.' }),
  d({ en: 'Here’s what worries me.', sv: 'Det här oroar mig.', ru: 'Вот что меня беспокоит.' }),
];
// Replies for the player who answers a price with a price of their own, or asks to sign.
const repliesWithNewTerms: readonly Text[] = [
  d({
    en: 'I’ll take that price if we change one thing.',
    sv: 'Jag tar priset om vi ändrar en sak.',
    ru: 'Такая цена подойдёт, если изменим один пункт.',
  }),
  d({
    en: 'The price works. Can we change how we start?',
    sv: 'Priset fungerar. Kan vi ändra starten?',
    ru: 'Цена подходит. Давайте поменяем условия.',
  }),
  d({
    en: 'Only with a change to the terms.',
    sv: 'Bara om vi ändrar villkoren.',
    ru: 'Только если изменим условия.',
  }),
];
const repliesWithNewPrice: readonly Text[] = [
  d({
    en: 'I’d like a better deal.',
    sv: 'Jag vill ha ett bättre bud.',
    ru: 'Хочу условия получше.',
  }),
  d({
    en: 'Let me try a different number.',
    sv: 'Jag provar en annan summa.',
    ru: 'Предложу другую сумму.',
  }),
  d({
    en: 'I need a bit more room.',
    sv: 'Jag behöver lite mer marginal.',
    ru: 'Мне нужен небольшой запас.',
  }),
];
const repliesWithSameOffer: readonly Text[] = [
  d({
    en: 'Can you promise that in writing?',
    sv: 'Kan ni lova det skriftligt?',
    ru: 'Закрепим письменно?',
  }),
  d({ en: 'We agree on the price.', sv: 'Vi är överens om priset.', ru: 'По цене договорились.' }),
  d({
    en: 'Let’s double-check the terms.',
    sv: 'Vi dubbelkollar villkoren.',
    ru: 'Сверим условия.',
  }),
];
const repliesBeforeSigning: readonly Text[] = [
  d({ en: 'Let’s settle this now.', sv: 'Vi avgör det nu.', ru: 'Давайте решим сейчас.' }),
  d({ en: 'That price works for me.', sv: 'Priset passar mig.', ru: 'Меня устраивает цена.' }),
  d({
    en: 'I’ll need that in writing.',
    sv: 'Jag vill ha det skriftligt.',
    ru: 'Мне это нужно в письменном виде.',
  }),
];

/** What a reply needs to know about the move it answers. */
export type Heard = Pick<LogEntry, 'i' | 'id' | 'kind'> & {
  after: { rate: number; term: number };
};
/** The part of a match the words depend on. */
export type Talk = Pick<MatchView, 'c' | 'story' | 'rate' | 'term'>;

/** Whether this is the quiet buyer who only says that she will think about it. */
const isSilence = ({ story, c }: Talk, side: Side, card: number): boolean =>
  card === LISTEN && side === BUYER && Boolean(story) && situationKind(c) === SILENT;

/** The answer to the other player's last move. */
export function reactionLine(t: Translate, talk: Talk, heard: Heard, reply: Reaction): string {
  if (reply < 0) {
    return '';
  }
  const { i: side, id: card, kind, after } = heard;
  const own = card in actionWords ? undefined : wordsOf(side, card).replies;
  if (own) {
    const line = at(own, reply);
    return typeof line === 'string' ? storyLine(t, line, talk.c) : t(line);
  }
  if (kind === Kind.price) {
    const price = money(t, cash({ c: talk.c, rate: after.rate }));
    return fill(t, at(repliesToPrice[side], reply), { price });
  }
  if (kind === Kind.sign) {
    return t(at(repliesToSigning, reply));
  }
  return t(at(isSilence(talk, side, card) ? repliesToSilence : otherReplies, reply));
}

export interface PlayedCard {
  id: number;
  rate: number;
  term: number;
}

function repliesToOffer(offer: Heard['after'], { rate, term }: PlayedCard): readonly Text[] {
  if (rate !== offer.rate) {
    return repliesWithNewPrice;
  }
  return term === offer.term ? repliesWithSameOffer : repliesWithNewTerms;
}
/** Like reactionLine, but fits the card that is played with it when a price was just named. */
export function replyLine(
  t: Translate,
  talk: Talk,
  heard: Heard,
  reply: Reaction,
  card: PlayedCard,
): string {
  const answersPrice = heard.kind === Kind.price && reply >= 0;
  if (answersPrice && which(card.id) === Kind.price) {
    return t(at(repliesToOffer(heard.after, card), reply));
  }
  if (answersPrice && which(card.id) === Kind.sign) {
    return t(at(repliesBeforeSigning, reply));
  }
  return reactionLine(t, talk, heard, reply);
}

const startInStages = d({
  en: 'We’d start in stages.',
  sv: 'Vi börjar i etapper.',
  ru: 'Начнём поэтапно.',
});
const payUpFront: BySide = [
  d({ en: 'You’d pay up front.', sv: 'Ni betalar i förskott.', ru: 'Оплата сразу за год.' }),
  d({ en: 'We’d pay up front.', sv: 'Vi betalar i förskott.', ru: 'Заплатим сразу за год.' }),
];
const letMeThink = d({
  en: 'Let me think about it.',
  sv: 'Jag ska fundera på det.',
  ru: 'Мне надо подумать.',
});

/** What a player says with a card or another move. */
export function cardLine(
  t: Translate,
  talk: Talk,
  side: Side,
  { id, rate, term }: PlayedCard,
): string {
  if (isSilence(talk, side, id)) {
    return t(letMeThink);
  }
  const action = actionWords[id];
  if (action) {
    return t(action.line);
  }
  const { line } = wordsOf(side, id);
  if (typeof line === 'string') {
    return storyLine(t, line, talk.c);
  }
  const words = fill(t, line, { price: money(t, cash({ c: talk.c, rate })) });
  return which(id) === Kind.price
    ? `${words} ${t(term ? startInStages : payUpFront[side])}`
    : words;
}

// Seller cards by how they follow the opening objection. The other cards compare the options.
const SHOW_RESULT = 20;
const ANSWERS_BY_ITSELF = [7, 8, 9, 10, SHOW_RESULT];
const TALKS_MONEY = [2, 4];
const ASKS_BACK = [0, 3, 5, 6];
const letsTalkPrice = d({
  en: 'Let’s talk price.',
  sv: 'Vi pratar pris.',
  ru: 'Давайте обсудим цену.',
});
const thatIsALot = d({
  en: 'I hear you. That’s a lot of money.',
  sv: 'Jag förstår. Det är mycket pengar.',
  ru: 'Понимаю. Сумма большая.',
});
const fairQuestion = d({
  en: 'Fair question. Let me ask you one first.',
  sv: 'Bra fråga. Får jag fråga en sak först?',
  ru: 'Справедливый вопрос. Можно сначала уточню?',
});
const letsCompare = d({
  en: 'Let’s compare the two options.',
  sv: 'Vi jämför de två alternativen.',
  ru: 'Давайте сравним оба варианта.',
});

/** How the seller answers the opening objection before the line on the first card. */
function firstAnswer(t: Translate, story: number, card: number): string {
  const { answer } = situationOf(story);
  if (answer) {
    return t(answer);
  }
  if (which(card) === Kind.price) {
    return t(letsTalkPrice);
  }
  const own = firstStory(story);
  if (own) {
    return card === SHOW_RESULT ? '' : t(own.answer);
  }
  if (ANSWERS_BY_ITSELF.includes(card)) {
    return '';
  }
  if (TALKS_MONEY.includes(card)) {
    return t(thatIsALot);
  }
  return t(ASKS_BACK.includes(card) ? fairQuestion : letsCompare);
}

/** The line on a card, exactly the same in the hand and in the log. */
export function spokenCard(
  t: Translate,
  talk: Talk,
  side: Side,
  card: PlayedCard,
  isFirst: boolean,
): string {
  const line = cardLine(t, talk, side, card);
  const opensTheGame = isFirst && side === SELLER && card.id < FIRST_LUCK_CARD;
  return opensTheGame ? `${firstAnswer(t, talk.c, card.id)} ${line}`.trim() : line;
}

const cardOf = ({ id, after }: LogEntry): PlayedCard => ({
  id,
  rate: after.rate,
  term: after.term,
});

/** What a player said in one turn: the reply to the card before it, then the card itself. */
export function messageAt(t: Translate, match: MatchView, turn: number): string {
  const entry = at(match.log, turn);
  const previous = match.log[turn - 1];
  const card = cardOf(entry);
  const reply = previous ? replyLine(t, match, previous, entry.rx, card) : '';
  return `${reply} ${spokenCard(t, match, entry.i, card, !previous)}`.trim();
}

export const lastMessage = (t: Translate, match: MatchView): string =>
  match.log.length > 0 ? messageAt(t, match, match.log.length - 1) : openLine(t, match.c);

/** The line that the latest one answers. */
export function wordsBefore(t: Translate, match: MatchView): string {
  const previous = match.log.at(-2);
  return previous
    ? spokenCard(t, match, previous.i, cardOf(previous), false)
    : openLine(t, match.c);
}

export const playedCards = (t: Translate, { rx, i, id }: LogEntry): string =>
  (rx >= 0 ? `${t(at(replyNames, rx))} + ` : '') + cardName(t, i, id);
