// Words used on several screens.
import type { Side } from '../../engine';
import { at } from '../../engine';
import { d } from '../../i18n';
import type { Text, Translate } from '../../i18n';

const locales = d({ en: 'en-US', sv: 'sv-SE', ru: 'ru-RU' });
export const money = (t: Translate, amount: number): string =>
  new Intl.NumberFormat(t(locales), {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0,
  }).format(amount);
export const plus = (value: number): string => (value > 0 ? `+${value}` : String(value));

/** Something that belongs to a side: the seller (Alex) first, then the buyer (Maya). */
export type BySide<T = Text> = readonly [seller: T, buyer: T];

export const fullNames: BySide<string> = ['Alex Reed', 'Maya Chen'];
export const firstNames: BySide<string> = ['Alex', 'Maya'];
export const sideNames: BySide = [
  d({ en: 'Seller', sv: 'Säljare', ru: 'Продавец' }),
  d({ en: 'Buyer', sv: 'Köpare', ru: 'Покупатель' }),
];
export const riskNames: BySide = [
  d({ en: 'Alex’s risk', sv: 'Alex risk', ru: 'Риск Алекса' }),
  d({ en: 'Maya’s risk', sv: 'Mayas risk', ru: 'Риск Майи' }),
];
export const trustNames: BySide = [
  d({ en: 'Alex’s trust', sv: 'Alex förtroende', ru: 'Доверие Алекса' }),
  d({ en: 'Maya’s trust', sv: 'Mayas förtroende', ru: 'Доверие Майи' }),
];
export const priceLimitNames: BySide = [
  d({ en: 'Alex’s lowest price', sv: 'Alex lägsta pris', ru: 'Минимальная цена Алекса' }),
  d({ en: 'Maya’s top price', sv: 'Mayas högsta pris', ru: 'Предел цены для Майи' }),
];

/** The five stacks of each side: the name on the stack, and what it is for. */
export const stackNames: BySide<readonly Text[]> = [
  [
    d({ en: 'Ask', sv: 'Fråga', ru: 'Вопрос' }),
    d({ en: 'Benefit', sv: 'Nytta', ru: 'Польза' }),
    d({ en: 'Proof', sv: 'Bevis', ru: 'Факты' }),
    d({ en: 'Price', sv: 'Pris', ru: 'Цена' }),
    d({ en: 'Sign', sv: 'Skriv på', ru: 'Подпись' }),
  ],
  [
    d({ en: 'Needs', sv: 'Behov', ru: 'Нужды' }),
    d({ en: 'Costs', sv: 'Kostnader', ru: 'Расходы' }),
    d({ en: 'Check', sv: 'Kolla', ru: 'Проверка' }),
    d({ en: 'Price', sv: 'Pris', ru: 'Цена' }),
    d({ en: 'Sign', sv: 'Skriv på', ru: 'Подпись' }),
  ],
];
export const stackName = (t: Translate, side: Side, stack: number): string =>
  t(at(stackNames[side], stack));

export const modeNames: readonly Text[] = [
  d({ en: 'Two on one screen', sv: 'Två vid samma skärm', ru: 'Вдвоём за одним экраном' }),
  d({ en: 'Play a friend online', sv: 'Möt en vän online', ru: 'С другом по сети' }),
  d({ en: 'Play the computer', sv: 'Möt datorn', ru: 'Против компьютера' }),
  d({ en: 'Watch AI play', sv: 'Se AI spela', ru: 'Смотреть игру ИИ' }),
];
export const levelNames: readonly Text[] = [
  d({ en: 'Easy', sv: 'Lätt', ru: 'Легко' }),
  d({ en: 'Medium', sv: 'Medel', ru: 'Средне' }),
  d({ en: 'Hard', sv: 'Svår', ru: 'Сложно' }),
];
export const paymentNames: readonly Text[] = [
  d({ en: 'Pay for the year now', sv: 'Betala hela året nu', ru: 'Оплата сразу за год' }),
  d({ en: 'Start small', sv: 'Börja smått', ru: 'Начать с малого' }),
];
export const replyNames: readonly Text[] = [
  d({ en: 'Push back', sv: 'Säg emot', ru: 'Возразить' }),
  d({ en: 'I hear you', sv: 'Jag hör dig', ru: 'Понимаю' }),
  d({ en: 'Play it safe', sv: 'Ta det lugnt', ru: 'Осторожно' }),
];

export const common = {
  year: d({ en: 'year', sv: 'år', ru: 'год' }),
  round: d({ en: 'Round', sv: 'Runda', ru: 'Раунд' }),
  turn: d({ en: 'Turn', sv: 'Drag', ru: 'Ход' }),
  turnOne: d({ en: 'turn', sv: 'drag', ru: 'ход' }),
  turnMany: d({ en: 'turns', sv: 'drag', ru: 'ходов' }),
  you: d({ en: 'You', sv: 'Du', ru: 'Вы' }),
  trust: d({ en: 'Trust', sv: 'Förtroende', ru: 'Доверие' }),
  atMost: d({ en: 'max ', sv: 'max ', ru: 'до ' }),
  atLeast: d({ en: 'min ', sv: 'minst ', ru: 'от ' }),
  pricePerYear: d({ en: 'Price per year', sv: 'Pris per år', ru: 'Цена за год' }),
  terms: d({ en: 'Terms', sv: 'Villkor', ru: 'Условия' }),
  newGame: d({ en: 'New game', sv: 'Nytt spel', ru: 'Новая игра' }),
  howToPlay: d({ en: 'How to play', sv: 'Så spelar du', ru: 'Как играть' }),
  whatIf: d({ en: 'What if?', sv: 'Tänk om?', ru: 'А что, если?' }),
  allCards: d({ en: 'All cards', sv: 'Alla kort', ru: 'Все карты' }),
  luckCard: d({ en: 'Luck card', sv: 'Turkort', ru: 'Карта удачи' }),
  luckCards: d({ en: 'Luck cards', sv: 'Turkort', ru: 'Карты удачи' }),
  pastGames: d({ en: 'Past games', sv: 'Tidigare spel', ru: 'Прошлые игры' }),
  chat: d({ en: 'Our chat', sv: 'Samtalet', ru: 'Разговор' }),
  clues: d({ en: 'Clues', sv: 'Ledtrådar', ru: 'Подсказки' }),
  secretLimits: d({
    en: 'Your secret limits',
    sv: 'Dina hemliga gränser',
    ru: 'Ваши тайные границы',
  }),
  story: d({ en: 'The story', sv: 'Berättelsen', ru: 'История' }),
  firstWords: d({ en: 'First words', sv: 'Första orden', ru: 'Первые слова' }),
  bonusTime: d({
    en: 'Bonus if you sign by round',
    sv: 'Bonus om ni skriver på senast runda',
    ru: 'Бонус, если подписать не позже раунда',
  }),
  playNow: d({ en: 'Play now', sv: 'Spela nu', ru: 'Играть' }),
  playTurn: d({ en: 'Play turn', sv: 'Spela drag', ru: 'Сыграть ход' }),
  backToGame: d({ en: 'Back to game', sv: 'Till spelet', ru: 'Вернуться в игру' }),
  watchReplay: d({ en: 'Watch replay', sv: 'Se repris', ru: 'Смотреть повтор' }),
  leaderboard: d({ en: 'Leaderboard', sv: 'Topplista', ru: 'Рейтинг' }),
  achievements: d({ en: 'Achievements', sv: 'Prestationer', ru: 'Достижения' }),
  shareScore: d({ en: 'Share score', sv: 'Dela resultat', ru: 'Опубликовать результат' }),
  puzzle: d({
    en: 'Puzzle: save the deal',
    sv: 'Klurig: rädda affären',
    ru: 'Задачка: спасти сделку',
  }),
  connect: d({ en: 'Connect', sv: 'Anslut', ru: 'Подключить' }),
  fourLights: d({ en: 'The four lights', sv: 'De fyra lamporna', ru: 'Четыре огонька' }),
  tryAgainLater: d({
    en: 'That didn’t work. Please try again.',
    sv: 'Det gick inte. Försök igen.',
    ru: 'Не получилось. Попробуйте ещё раз.',
  }),
  freeAi: d({ en: 'Free AI', sv: 'Gratis-AI', ru: 'Бесплатный ИИ' }),
  practice: d({ en: 'Practice', sv: 'Övning', ru: 'Тренировка' }),
};

export const perYear = (t: Translate, amount: number): string =>
  `${money(t, amount)} / ${t(common.year)}`;
export const atMost = (t: Translate, value: number | string): string => t(common.atMost) + value;
export const atLeast = (t: Translate, value: number | string): string => t(common.atLeast) + value;

export const lightNames: readonly Text[] = [
  d({ en: 'Proof', sv: 'Bevis', ru: 'Факты' }),
  d({ en: 'Price', sv: 'Pris', ru: 'Цена' }),
  d({ en: 'Trust', sv: 'Förtroende', ru: 'Доверие' }),
  d({ en: 'Calm', sv: 'Lugn', ru: 'Спокойствие' }),
];
export const lightStates: readonly Text[] = [
  d({ en: 'missing', sv: 'saknas', ru: 'нет' }),
  d({ en: 'fine', sv: 'bra', ru: 'всё хорошо' }),
  d({ en: 'in trouble', sv: 'i fara', ru: 'беда' }),
  d({ en: 'close to the limit', sv: 'nära gränsen', ru: 'близко к пределу' }),
];
export const lightRules = d({
  en: 'A deal needs all four: proof, a price that fits, trust and calm. Dark is missing, yellow is close to the limit, red breaks the deal if nobody fixes it.',
  sv: 'En affär behöver alla fyra: bevis, ett pris som passar, förtroende och lugn. Mörk saknas, gul är nära gränsen, röd spräcker affären om ingen fixar det.',
  ru: 'Для сделки нужны все четыре: факты, подходящая цена, доверие и спокойствие. Тёмный — чего-то не хватает, жёлтый — близко к пределу, красный сорвёт сделку, если ничего не сделать.',
});

/** The same title as the page has before the game starts. */
export const pageTitle = d({
  en: 'Parley: a free card game for practising sales negotiation',
  sv: 'Parley: gratis kortspel där du övar på att förhandla',
  ru: 'Parley: бесплатная карточная игра о переговорах',
});
