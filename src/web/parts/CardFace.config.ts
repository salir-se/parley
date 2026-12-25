import { d } from '../../i18n';

export const text = {
  best: d({ en: 'Best', sv: 'Bäst', ru: 'Лучше всего' }),
  nextTurn: d({ en: 'Next turn', sv: 'Nästa drag', ru: 'Следующий ход' }),
  trick: d({
    en: 'A trick: −{{TRICK_COST}} points if you sign.',
    sv: 'Ett trick: −{{TRICK_COST}} poäng om ni skriver på.',
    ru: 'Уловка: −{{TRICK_COST}} очков при подписании.',
  }),
  weak: d({
    en: 'Doesn’t count as proof.',
    sv: 'Räknas inte som bevis.',
    ru: 'Не считается фактом.',
  }),
  give: d({
    en: 'They learn something about you.',
    sv: 'Motparten får veta något om dig.',
    ru: 'О вас тоже кое-что узнают.',
  }),
  peek: d({
    en: 'Shows you one of their cards.',
    sv: 'Visar ett av motpartens kort.',
    ru: 'Покажет одну из чужих карт.',
  }),
  looksFor: d({ en: 'Looks for', sv: 'Letar efter', ru: 'Ищет' }),
  anyTime: d({
    en: 'Works at any time.',
    sv: 'Funkar när som helst.',
    ru: 'Работает в любой момент.',
  }),
};
