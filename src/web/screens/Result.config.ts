import { d } from '../../i18n';

export const text = {
  goodCall: d({ en: 'Good call!', sv: 'Rätt beslut!', ru: 'Верное решение!' }),
  noDeal: d({
    en: 'No deal means zero points for both.',
    sv: 'Ingen affär ger noll poäng till båda.',
    ru: 'Без сделки у обоих ноль очков.',
  }),
  wonTogether: d({ en: 'Won together', sv: 'Vunnet ihop', ru: 'Выгода на двоих' }),
  tricksUsed: d({ en: 'Tricks used', sv: 'Använda trick', ru: 'Уловки' }),
  tricksRemembered: d({
    en: 'They work once. People remember them.',
    sv: 'De funkar en gång. Folk minns dem.',
    ru: 'Срабатывают один раз. А помнят их долго.',
  }),
  bigMoment: d({
    en: 'Jump to a big moment',
    sv: 'Hoppa till ett viktigt ögonblick',
    ru: 'Перейти к важному моменту',
  }),
  playAgain: d({ en: 'Play again', sv: 'Spela igen', ru: 'Сыграть ещё' }),
  watchAgain: d({ en: 'Watch it again', sv: 'Se matchen igen', ru: 'Посмотреть ещё раз' }),
  seeSecrets: d({
    en: 'See everyone’s secrets',
    sv: 'Se allas hemligheter',
    ru: 'Раскрыть все секреты',
  }),
  cardsPlayed: d({ en: 'Cards played', sv: 'Spelade kort', ru: 'Сыграно карт' }),
  changeGame: d({ en: 'Change the game', sv: 'Ändra spelet', ru: 'Другая партия' }),
};
export const SHOWN_MOMENTS = 4;
