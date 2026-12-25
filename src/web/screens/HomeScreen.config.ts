import { Kind } from '../../engine/codes';
import { d } from '../../i18n';

export const text = {
  kicker: d({
    en: 'A quick card game about making deals',
    sv: 'Ett snabbt kortspel om att göra affär',
    ru: 'Быстрая карточная игра о сделках',
  }),
  heading: d({ en: 'Make a deal', sv: 'Gör en affär', ru: 'Заключите сделку' }),
  lead: d({
    en: 'Every card is something you can say. Pick your words, read the other side and shake hands before time runs out.',
    sv: 'Varje kort är något du kan säga. Välj dina ord, läs av motparten och skaka hand innan tiden tar slut.',
    ru: 'Каждая карта — это реплика. Выбирайте слова, разгадайте собеседника и пожмите руки, пока не вышло время.',
  }),
  continueGame: d({ en: 'Continue game', sv: 'Fortsätt spelet', ru: 'Продолжить игру' }),
  moreWays: d({ en: 'More ways to play', sv: 'Fler sätt att spela', ru: 'Другие режимы' }),
  cardName: d({ en: 'Meet halfway', sv: 'Mötas på mitten', ru: 'Навстречу друг другу' }),
  cardLine: d({
    en: 'What price would work for both of us?',
    sv: 'Vilket pris funkar för oss båda?',
    ru: 'Какая цена устроит нас обоих?',
  }),
  storiesClosed: d({ en: 'Stories closed', sv: 'Klara berättelser', ru: 'Закрытые истории' }),
};
export const SHOWN_STACKS = [Kind.proof, Kind.benefit, Kind.price, Kind.sign, Kind.ask];
