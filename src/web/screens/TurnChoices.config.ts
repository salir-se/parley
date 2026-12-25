import type { Reaction } from '../../engine';
import { Reply } from '../../engine/codes';
import { d } from '../../i18n';
import type { BySide } from '../texts/common';

export const text = {
  respond: d({ en: 'Respond', sv: 'Svara', ru: 'Ответьте' }),
  replyChosen: d({ en: 'Reply chosen', sv: 'Svar valt', ru: 'Ответ выбран' }),
  pickOne: d({ en: 'Pick one', sv: 'Välj ett', ru: 'Выберите один' }),
  newCard: d({ en: 'New card', sv: 'Nytt kort', ru: 'Новая карта' }),
  notSure: d({
    en: 'Not sure what to say?',
    sv: 'Osäker på vad du ska säga?',
    ru: 'Не знаете, что сказать?',
  }),
  chooseReply: d({
    en: 'Choose a reply first',
    sv: 'Välj ett svar först',
    ru: 'Сначала выберите ответ',
  }),
  pickReply: d({
    en: 'Pick 1 of 3 replies to unlock Play turn.',
    sv: 'Välj ett av tre svar för att spela ditt drag.',
    ru: 'Выберите один из трёх ответов, чтобы сыграть ход.',
  }),
};
export const handNames: BySide = [
  d({ en: 'Seller’s hand', sv: 'Säljarens kort', ru: 'Карты продавца' }),
  d({ en: 'Buyer’s hand', sv: 'Köparens kort', ru: 'Карты покупателя' }),
];
/** By the side of the player who gets the advice. */
export const planAdvice: BySide = [
  d({
    en: 'Try it in What if? first and see how Maya might answer.',
    sv: 'Prova i Tänk om? först och se vad Maya kan svara.',
    ru: 'Сначала проверьте в «А что, если?» и посмотрите, что могут ответить.',
  }),
  d({
    en: 'Try it in What if? first and see how Alex might answer.',
    sv: 'Prova i Tänk om? först och se vad Alex kan svara.',
    ru: 'Сначала проверьте в «А что, если?» и посмотрите, что могут ответить.',
  }),
];
/** Points new players to the planning screen until they have opened it once. */
export const NUDGED_TURNS = 3;
export const REPLIES: readonly Reaction[] = [Reply.pushBack, Reply.listen, Reply.playSafe];
export const REPLY_ICONS = ['target', 'check', 'case'] as const;
