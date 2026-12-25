// Short words about what a card does.
import { at, otherSide } from '../../engine';
import type { CardEffect, IntentEffect, LuckEnd, Moment, Side } from '../../engine';
import { d, noText } from '../../i18n';
import type { Text, Translate } from '../../i18n';
import { wordsOf } from './card-words';
import { plus, riskNames, trustNames } from './common';
import type { BySide } from './common';
import { situationOf } from './situations';

export const moments: Readonly<Record<Moment, Text>> = {
  open: d({ en: 'as your first move', sv: 'som ditt första drag', ru: 'первым ходом' }),
  need: d({
    en: 'after a question or a need',
    sv: 'efter en fråga eller ett behov',
    ru: 'после вопроса о нуждах',
  }),
  value: d({
    en: 'after talk of savings',
    sv: 'efter prat om nyttan',
    ru: 'после разговора о выгоде',
  }),
  test: d({
    en: 'after proof or a check',
    sv: 'efter bevis eller en kontroll',
    ru: 'после фактов или проверки',
  }),
  price: d({ en: 'right after a price', sv: 'direkt efter ett pris', ru: 'сразу после цены' }),
  asked: d({
    en: 'if you asked first',
    sv: 'om du har frågat först',
    ru: 'если вы уже спрашивали',
  }),
  valued: d({
    en: 'once the benefit is clear',
    sv: 'när nyttan är tydlig',
    ru: 'когда выгода уже ясна',
  }),
  proven: d({ en: 'once there is proof', sv: 'när det finns bevis', ru: 'когда уже есть факты' }),
  unproven: d({
    en: 'as the first proof',
    sv: 'som första bevis',
    ru: 'как первое доказательство',
  }),
  noprice: d({
    en: 'before any price',
    sv: 'innan något pris nämnts',
    ru: 'пока цену не называли',
  }),
  firstprice: d({
    en: 'as your first price',
    sv: 'som ditt första pris',
    ru: 'как ваша первая цена',
  }),
  both: d({
    en: 'when both have named a price',
    sv: 'när båda har nämnt ett pris',
    ru: 'когда оба назвали цену',
  }),
  worried: d({
    en: 'when they’re worried',
    sv: 'när motparten är orolig',
    ru: 'когда собеседник тревожится',
  }),
  nervous: d({ en: 'when you’re worried', sv: 'när du är orolig', ru: 'когда вам тревожно' }),
  calm: d({ en: 'when both are calm', sv: 'när båda är lugna', ru: 'когда оба спокойны' }),
  early: d({ en: 'early in the talk', sv: 'tidigt i samtalet', ru: 'в начале разговора' }),
  late: d({ en: 'later in the talk', sv: 'senare i samtalet', ru: 'ближе к концу' }),
  ready: d({ en: 'after proof and price', sv: 'efter bevis och pris', ru: 'после фактов и цены' }),
  high: d({ en: 'near full price', sv: 'nära fullt pris', ru: 'почти за полную цену' }),
};

const effectText = {
  twoClues: d({ en: 'two clues', sv: 'två ledtrådar', ru: 'две подсказки' }),
  isProof: d({ en: 'counts as proof', sv: 'räknas som bevis', ru: 'считается фактом' }),
  givesClue: d({
    en: 'they get a clue about you',
    sv: 'motparten får en ledtråd',
    ru: 'о вас узнают лишнее',
  }),
};
export function effectWords(t: Translate, side: Side, effect: LuckEnd | CardEffect): string {
  const { trust, mine, other } = effect;
  const { clues, proof, give }: LuckEnd = effect;
  return [
    trust ? `${t(trustNames[otherSide(side)])} ${plus(trust)}` : '',
    mine ? `${t(riskNames[side])} ${plus(mine)}` : '',
    other ? `${t(riskNames[otherSide(side)])} ${plus(other)}` : '',
    clues ? t(effectText.twoClues) : '',
    proof ? t(effectText.isProof) : '',
    give ? t(effectText.givesClue) : '',
  ]
    .filter(Boolean)
    .join(', ');
}

/** What a question can find out, first by a buyer and then by a seller. */
const priceClues: BySide = [
  d({ en: 'their top price', sv: 'högsta priset', ru: 'верхнюю цену' }),
  d({ en: 'their lowest price', sv: 'lägsta priset', ru: 'нижнюю цену' }),
];
const otherClues = [
  d({ en: 'their wish', sv: 'önskemålet', ru: 'желание' }),
  d({ en: 'how much risk they can take', sv: 'hur mycket risk de tål', ru: 'предел риска' }),
  d({ en: 'their bonus date', sv: 'bonusdatumet', ru: 'срок бонуса' }),
];
export const clueName = (t: Translate, side: Side, clue: number): string =>
  t(clue === 0 ? priceClues[side] : at(otherClues, clue - 1));

const itWorked = d({ en: 'It worked!', sv: 'Det funkade!', ru: 'Сработало!' });
const badLuck = d({
  en: 'Bad luck this time.',
  sv: 'Otur den här gången.',
  ru: 'На этот раз не повезло.',
});
export function luckLine(t: Translate, side: Side, card: number, hasWon: boolean): string {
  const { good = itWorked, bad = badLuck } = wordsOf(side, card);
  return t(hasWon ? good : bad);
}

const signals = {
  match: d({ en: 'Great match', sv: 'Bra ihop', ru: 'Отлично сочетается' }),
  pushy: d({ en: 'Too pushy', sv: 'För påträngande', ru: 'Слишком напористо' }),
};
/** Why a card does something special right now. */
export function effectSignal(t: Translate, effect: IntentEffect, story: number): string {
  if (effect.twist) {
    const { twist = noText } = situationOf(story);
    return `! ${t(twist)}`;
  }
  if (effect.combo) {
    return `✦ ${t(signals.match)}`;
  }
  return effect.pressure ? t(signals.pushy) : '';
}

export function effectLine(t: Translate, side: Side, effect: IntentEffect, story: number): string {
  const signal = effectSignal(t, effect, story);
  const changes = [
    `${t(trustNames[otherSide(side)])} ${plus(effect.trust)}`,
    `${t(riskNames[side])} ${plus(effect.mine)}`,
    `${t(riskNames[otherSide(side)])} ${plus(effect.other)}`,
  ].join('  /  ');
  return signal ? `${signal} · ${changes}` : changes;
}
