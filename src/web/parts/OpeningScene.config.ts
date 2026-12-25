import { d } from '../../i18n';
import type { BySide } from '../texts/common';

export const text = {
  stay: d({
    en: 'We’d love to keep you. It’s {{price}} for the next year.',
    sv: 'Vi vill gärna ha er kvar. Nästa år kostar det {{price}}.',
    ru: 'Мы очень хотим, чтобы вы остались. Следующий год стоит {{price}}.',
  }),
  welcomeBack: d({
    en: 'Welcome back! This year it’s {{price}}.',
    sv: 'Välkommen tillbaka! I år kostar det {{price}}.',
    ru: 'С возвращением! В этом году цена {{price}}.',
  }),
  offer: d({
    en: 'We can do this for {{price}} a year.',
    sv: 'Vi kan göra det för {{price}} om året.',
    ru: 'Наша цена — {{price}} в год.',
  }),
  startingPrice: d({ en: 'Starting price', sv: 'Startpris', ru: 'Начальная цена' }),
  rounds: d({ en: 'Rounds', sv: 'Rundor', ru: 'Раундов' }),
};
export const goals: BySide = [
  d({
    en: 'Wants to sell without losing money.',
    sv: 'Vill sälja utan att gå back.',
    ru: 'Хочет продать и не остаться в убытке.',
  }),
  d({
    en: 'Wants it to work, at a price the team can pay.',
    sv: 'Vill att det funkar till ett pris teamet har råd med.',
    ru: 'Хочет, чтобы всё работало и хватило денег.',
  }),
];
