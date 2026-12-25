import type { Reaction } from '../../engine';
import { d } from '../../i18n';
import type { Translate } from '../../i18n';
import type { Text } from '../../i18n';
import { replyNames } from '../texts/common';
import type { BySide } from '../texts/common';

export const text = {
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
export type Odds = Parameters<Translate>[0];
/** By the side that answers. */
export const answerOdds: BySide<Odds> = [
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
/** The planner does not choose a price for later turns, so the example line uses a likely one. */
export const LIKELY_PRICE: BySide<number> = [95, 90];
/** Two points more or less is noise in the estimate. */
export const CLOSE_ENOUGH = 2;
export const REPLIES: readonly { reply: Reaction; name: Text }[] = replyNames.map((name, k) => ({
  reply: k as Reaction,
  name,
}));
