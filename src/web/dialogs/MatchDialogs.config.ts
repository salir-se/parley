import { d } from '../../i18n';
import type { BySide } from '../texts/common';

export const text = {
  onlyYou: d({
    en: 'Only you can see these. Stay inside all three and get a signature. Get your star wish too and the deal is worth more to you.',
    sv: 'Bara du ser dem. Håll dig inom alla tre och få en underskrift. Går önskan vid stjärnan också igenom blir affären mer värd för dig.',
    ru: 'Их видите только вы. Не выходите за все три и получите подпись. Если исполнится и желание со звездой, сделка станет выгоднее.',
  }),
  foundOut: d({ en: 'What you found out', sv: 'Det här vet du', ru: 'Что вы узнали' }),
  spotted: d({
    en: 'Cards you spotted',
    sv: 'Kort du har sett',
    ru: 'Карты, которые вы подсмотрели',
  }),
  wishesFor: d({ en: 'Wishes for', sv: 'Önskar', ru: 'Желание' }),
  toFindClue: d({
    en: ' to find a new clue. Often you’ll spot one of their cards too.',
    sv: ' för att få en ny ledtråd. Ofta ser du ett av motspelarens kort också.',
    ru: ', чтобы получить подсказку. Часто удаётся подсмотреть и карту соперника.',
  }),
  watch: d({ en: 'Watch', sv: 'Visa', ru: 'Смотреть' }),
  leaveAsFriends: d({
    en: 'Leave as friends? It’s the right move only if no price works for both of you. If one does, you both get zero.',
    sv: 'Skiljas som vänner? Det är rätt bara om inget pris passar er båda. Om det finns ett får båda noll.',
    ru: 'Расстаться друзьями? Это верно, только если ни одна цена не подходит обоим. Если подходит, у обоих ноль.',
  }),
  endGame: d({
    en: 'End this game with zero points for both sides?',
    sv: 'Avsluta med noll poäng för båda?',
    ru: 'Завершить игру с нулём очков для обеих сторон?',
  }),
  tryIt: d({ en: 'Try it', sv: 'Prova', ru: 'Попробовать' }),
  max: d({ en: 'max', sv: 'max', ru: 'максимум' }),
  puzzleStory: d({
    en: 'Trouble! Your crew was sent to another job, and Maya asks what happens if the start goes wrong. The price on the table is $71,250.',
    sv: 'Kris! Ditt folk skickades till ett annat jobb, och Maya undrar vad som händer om starten går fel. Priset på bordet är 71 250 dollar.',
    ru: 'Беда! Вашу команду забрали на другую работу, а Майя спрашивает, что будет, если запуск сорвётся. На столе цена 71 250 долларов.',
  }),
  puzzleHint: d({
    en: 'You get one turn to calm things down. After that, three turns are left to sign, counting Maya’s. Tip: look at your star card.',
    sv: 'Du har ett drag på dig att lugna läget. Sedan återstår tre drag för att skriva på, Mayas inräknade. Tips: titta på ditt stjärnkort.',
    ru: 'У вас один ход, чтобы всех успокоить. Потом останется три хода до подписи, считая ходы Майи. Совет: посмотрите на карту со звездой.',
  }),
  playAsSeller: d({ en: 'Play as seller', sv: 'Spela som säljare', ru: 'Играть за продавца' }),
};
export const playForClues: BySide = [
  d({
    en: 'Play Ask or Benefit',
    sv: 'Spela Fråga eller Nytta',
    ru: 'Сыграйте «Вопрос» или «Пользу»',
  }),
  d({
    en: 'Play Needs or Costs',
    sv: 'Spela Behov eller Kostnader',
    ru: 'Сыграйте «Нужды» или «Расходы»',
  }),
];
export const planHelp = {
  chess: d({
    en: 'Think like a chess player',
    sv: 'Tänk som en schackspelare',
    ru: 'Думайте как шахматист',
  }),
  pick: d({
    en: '1 · Pick what you’d say',
    sv: '1 · Välj vad du skulle säga',
    ru: '1 · Выберите, что сказать',
  }),
  gut: d({
    en: 'Trust your gut first. The scores show up after your pick.',
    sv: 'Lita på magkänslan först. Poängen syns när du har valt.',
    ru: 'Сначала доверьтесь чутью. Очки появятся после выбора.',
  }),
  scores: d({ en: '2 · Read the scores', sv: '2 · Läs poängen', ru: '2 · Посмотрите на очки' }),
  number: d({
    en: 'The number is how many points out of 100 you can expect that way. Green is great, yellow is okay, red is a trap.',
    sv: 'Siffran visar hur många poäng av 100 du kan vänta dig den vägen. Grönt är toppen, gult är okej, rött är en fälla.',
    ru: 'Число — сколько очков из 100 можно ждать на этом пути. Зелёный — отлично, жёлтый — нормально, красный — ловушка.',
  }),
  follow: d({ en: '3 · Follow a branch', sv: '3 · Följ en gren', ru: '3 · Идите по ветке' }),
  isItRight: d({ en: 'Is it always right?', sv: 'Stämmer det alltid?', ru: 'Это всегда верно?' }),
};
// By the side of the person who answers.
export const ifISay: BySide = [
  d({
    en: '“If I say this, Alex says that, and then I say…” The tree shows your next three turns and Alex’s most likely answers in between.',
    sv: '”Om jag säger det här, säger Alex det där, och sen säger jag…” Trädet visar dina tre nästa drag och de troligaste svaren däremellan.',
    ru: '«Если я скажу это, Алекс ответит то, и тогда я скажу…» Дерево показывает три ваших хода и самые вероятные ответы между ними.',
  }),
  d({
    en: '“If I say this, Maya says that, and then I say…” The tree shows your next three turns and Maya’s most likely answers in between.',
    sv: '”Om jag säger det här, säger Maya det där, och sen säger jag…” Trädet visar dina tre nästa drag och de troligaste svaren däremellan.',
    ru: '«Если я скажу это, Майя ответит то, и тогда я скажу…» Дерево показывает три ваших хода и самые вероятные ответы между ними.',
  }),
];
export const tapAnyCard: BySide = [
  d({
    en: 'Tap any card to see what comes next. The % on Alex’s cards tells you how likely that answer is.',
    sv: 'Tryck på ett kort för att se vad som händer sen. Procenten på Alex kort visar hur troligt svaret är.',
    ru: 'Нажмите на любую карту и увидите, что будет дальше. Процент на картах собеседника — вероятность такого ответа.',
  }),
  d({
    en: 'Tap any card to see what comes next. The % on Maya’s cards tells you how likely that answer is.',
    sv: 'Tryck på ett kort för att se vad som händer sen. Procenten på Mayas kort visar hur troligt svaret är.',
    ru: 'Нажмите на любую карту и увидите, что будет дальше. Процент на картах собеседника — вероятность такого ответа.',
  }),
];
export const notAlwaysRight: BySide = [
  d({
    en: 'No. The game tries hundreds of possible talks and guesses the cards you can’t see. The real Alex can still surprise you.',
    sv: 'Nej. Spelet provar hundratals möjliga samtal och gissar korten du inte ser. Den riktiga Alex kan ändå överraska dig.',
    ru: 'Нет. Игра проверяет сотни возможных разговоров и угадывает карты, которых вы не видите. В настоящей игре вас всё равно могут удивить.',
  }),
  d({
    en: 'No. The game tries hundreds of possible talks and guesses the cards you can’t see. The real Maya can still surprise you.',
    sv: 'Nej. Spelet provar hundratals möjliga samtal och gissar korten du inte ser. Den riktiga Maya kan ändå överraska dig.',
    ru: 'Нет. Игра проверяет сотни возможных разговоров и угадывает карты, которых вы не видите. В настоящей игре вас всё равно могут удивить.',
  }),
];
export const PUZZLE_RISK = 76;
export const PUZZLE_LIMIT = 62;
