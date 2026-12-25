import { d } from '../../i18n';
import type { Text } from '../../i18n';
import { common, modeNames } from '../texts/common';

export const text = {
  yourBest: d({ en: 'Your best', sv: 'Ditt bästa', ru: 'Ваш рекорд' }),
  wins: d({ en: 'Wins', sv: 'Vinster', ru: 'Победы' }),
  reviewBest: d({ en: 'Review personal best', sv: 'Visa ditt rekord', ru: 'Мой рекорд' }),
  explain: d({
    en: 'Top 50 shared deals. Both players share the score. Fewer cards break ties. Online results are verified against the room. Other modes are practice results from players’ devices.',
    sv: 'Topp 50 delade avtal. Båda delar poängen. Färre kort vinner vid lika resultat. Onlinedueller verifieras i spelrummet. Övriga resultat är övning från spelarnas enheter.',
    ru: '50 лучших сделок с общим счётом. При равенстве выигрывает пара с меньшим числом карт. Сетевые партии проверяются по комнате. Остальные результаты тренировочные, с устройств игроков.',
  }),
  allModes: d({ en: 'All modes', sv: 'Alla lägen', ru: 'Все режимы' }),
  withReplay: d({ en: 'With replay', sv: 'Med repris', ru: 'С повтором' }),
  cards: d({ en: 'cards', sv: 'kort', ru: 'карт' }),
  withdraw: d({ en: 'Withdraw replay', sv: 'Dölj repris', ru: 'Скрыть повтор' }),
  remove: d({ en: 'Remove score', sv: 'Ta bort resultat', ru: 'Убрать результат' }),
  noReplays: d({
    en: 'No shared replays yet',
    sv: 'Inga delade repriser än',
    ru: 'Пока нет общих повторов',
  }),
  firstPlace: d({
    en: 'The first place is open',
    sv: 'Förstaplatsen är ledig',
    ru: 'Первое место свободно',
  }),
  howToShare: d({
    en: 'Sign a deal, then choose Share score.',
    sv: 'Skriv på en affär och välj sedan Dela resultat.',
    ru: 'Заключите сделку, а потом нажмите «Опубликовать результат».',
  }),
  otherScores: d({
    en: 'Manage my other scores',
    sv: 'Hantera övriga resultat',
    ru: 'Остальные мои результаты',
  }),
  failed: d({
    en: 'Could not update standings. Check your connection. Online results need an active room.',
    sv: 'Kunde inte uppdatera listan. Kontrollera anslutningen. Onlineresultat kräver ett aktivt rum.',
    ru: 'Не удалось обновить рейтинг. Проверьте соединение. Для сетевого результата нужна активная комната.',
  }),
  everyoneSees: d({
    en: 'Everyone will see your nickname, score and awards, plus which story and side you played. Your secret limits stay secret.',
    sv: 'Alla ser ditt smeknamn, dina poäng och utmärkelser, och vilken berättelse och sida du spelade. Dina hemliga gränser förblir hemliga.',
    ru: 'Все увидят ваш ник, очки и награды, а ещё историю и сторону, за которую вы играли. Тайные границы останутся тайными.',
  }),
  nickname: d({ en: 'Nickname', sv: 'Smeknamn', ru: 'Ник' }),
  letWatch: d({
    en: 'Let others watch this game',
    sv: 'Låt andra se matchen',
    ru: 'Разрешить смотреть эту игру',
  }),
  theyWillSee: d({
    en: 'They’ll see the cards, the chat and the prices. Leave it off to share only your score.',
    sv: 'De ser korten, samtalet och priserna. Lämna rutan tom för att bara dela poängen.',
    ru: 'Будут видны карты, разговор и цены. Не ставьте галочку, если хотите поделиться только счётом.',
  }),
  badAlias: d({
    en: 'Use 2–22 letters, numbers, spaces or . _ -',
    sv: 'Använd 2–22 bokstäver, siffror, mellanslag eller . _ -',
    ru: 'Введите 2–22 буквы, цифры, пробелы или . _ -',
  }),
};
/** The lists of the leaderboard, by number. */
export const boardNames: readonly Text[] = [
  ...modeNames,
  d({ en: 'Luma challenge', sv: 'Luma-utmaning', ru: 'Испытание Luma' }),
  common.practice,
];
export const PODIUM = 3;
