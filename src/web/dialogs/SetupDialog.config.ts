import { d } from '../../i18n';
import type { Text } from '../../i18n';

export const text = {
  story: d({ en: 'Story', sv: 'Berättelse', ru: 'История' }),
  scenario: d({ en: 'Scenario', sv: 'Scenario', ru: 'Сценарий' }),
  anyLevel: d({ en: 'Any', sv: 'Alla', ru: 'Любая' }),
  surprise: d({ en: 'Surprise me', sv: 'Överraska mig', ru: 'Удивите меня' }),
  howMany: d({ en: 'How many rounds?', sv: 'Hur många rundor?', ru: 'Сколько раундов?' }),
  roundsHint: d({
    en: 'In each round you both get one turn. Five is a quick game.',
    sv: 'I varje runda får båda ett drag. Fem är ett snabbt spel.',
    ru: 'В каждом раунде у обоих по ходу. Пять — быстрая партия.',
  }),
  weWillPick: d({
    en: 'We’ll pick one for you.',
    sv: 'Vi väljer en åt dig.',
    ru: 'Мы выберем за вас.',
  }),
  createRoom: d({ en: 'Create room', sv: 'Skapa rum', ru: 'Создать комнату' }),
  startGame: d({ en: 'Start game', sv: 'Starta spel', ru: 'Начать игру' }),
  more: d({ en: 'More', sv: 'Mer', ru: 'Ещё' }),
  startCode: d({ en: 'Start code', sv: 'Startkod', ru: 'Код игры' }),
  join: d({ en: 'Join', sv: 'Anslut', ru: 'Войти' }),
  invitation: d({
    en: 'A friend wants to make a deal with you. Ready?',
    sv: 'En vän vill göra affär med dig. Är du redo?',
    ru: 'Друг хочет заключить с вами сделку. Готовы?',
  }),
};
export const modeHints: readonly Text[] = [
  d({
    en: 'Take turns on one screen. Your cards stay hidden while you pass it over.',
    sv: 'Turas om vid samma skärm. Korten döljs när ni byter plats.',
    ru: 'Ходите по очереди за одним экраном. Пока передаёте его, карты скрыты.',
  }),
  d({
    en: 'Send a friend a link. Neither of you sees the other’s secrets.',
    sv: 'Skicka en länk till en vän. Ingen ser den andras hemligheter.',
    ru: 'Отправьте другу ссылку. Чужих секретов никто не увидит.',
  }),
  d({
    en: 'The computer plays the other side. A match takes a few minutes.',
    sv: 'Datorn spelar den andra sidan. En match tar några minuter.',
    ru: 'За другую сторону играет компьютер. Партия займёт несколько минут.',
  }),
  d({
    en: 'Sit back and watch two AIs try to make a deal.',
    sv: 'Luta dig tillbaka och se två AI försöka göra affär.',
    ru: 'Устройтесь поудобнее и смотрите, как торгуются два ИИ.',
  }),
];
export const SURPRISE = -1;
