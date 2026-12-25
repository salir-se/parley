import type { Blocker } from '../../engine';
import { BUYER, SELLER } from '../../engine/codes';
import { d } from '../../i18n';
import type { Text } from '../../i18n';
import { riskNames } from '../texts/common';
import type { BySide } from '../texts/common';

export const text = {
  ai: d({ en: 'AI', sv: 'AI', ru: 'ИИ' }),
  testResult: d({ en: 'Test result', sv: 'Testresultat', ru: 'Итог теста' }),
  trickCaughtUp: d({
    en: 'the trick caught up.',
    sv: 'tricket slog tillbaka.',
    ru: 'уловка аукнулась.',
  }),
  drewCard: d({
    en: 'You drew a new card',
    sv: 'Du drog ett nytt kort',
    ru: 'Вы взяли новую карту',
  }),
  riskTooHigh: d({
    en: 'Your risk is too high. You’ll get one turn to fix it.',
    sv: 'Din risk är för hög. Du får ett drag på dig att fixa det.',
    ru: 'Ваш риск слишком высок. У вас будет один ход, чтобы это исправить.',
  }),
  lastChance: d({
    en: 'Too risky! Get your risk down to {{limit}} or less this turn, or the deal is off.',
    sv: 'För riskabelt! Få ner din risk till {{limit}} eller lägre i det här draget, annars spricker affären.',
    ru: 'Слишком рискованно! Снизьте свой риск до {{limit}} или ниже этим ходом, иначе сделка сорвётся.',
  }),
  cutYourRisk: d({
    en: 'Cut your risk by at least 14 this turn. Then find a price Maya can pay.',
    sv: 'Sänk din risk med minst 14 i det här draget. Hitta sedan ett pris som Maya har råd med.',
    ru: 'Снизьте свой риск минимум на 14 этим ходом. Потом найдите цену, которая по карману Майе.',
  }),
  cantSign: d({
    en: 'You can’t sign yet. Sort out: ',
    sv: 'Det går inte att skriva på än. Lös först: ',
    ru: 'Подписать пока нельзя. Сначала решите: ',
  }),
  theirProblem: d({
    en: 'something on the other side. Ask what’s wrong',
    sv: 'något hos motparten. Fråga vad som är fel',
    ru: 'что-то смущает другую сторону. Спросите, что не так',
  }),
  lastTurn: d({
    en: 'This is the last turn, and there’s nothing to sign. Next time, ask a little earlier.',
    sv: 'Det här är sista draget och det finns inget att skriva på. Fråga lite tidigare nästa gång.',
    ru: 'Это последний ход, а подписывать нечего. В следующий раз попросите подпись чуть раньше.',
  }),
  waitingFor: d({ en: 'Waiting for', sv: 'Väntar på', ru: 'Ожидаем' }),
};
export const aboutToGiveUp: BySide = [
  d({
    en: 'Alex is about to give up. Help bring that risk down.',
    sv: 'Alex är på väg att ge upp. Hjälp till att sänka risken.',
    ru: 'Алекс вот-вот откажется. Помогите снизить риск.',
  }),
  d({
    en: 'Maya is about to give up. Help bring that risk down.',
    sv: 'Maya är på väg att ge upp. Hjälp till att sänka risken.',
    ru: 'Майя вот-вот откажется. Помогите снизить риск.',
  }),
];
export const goalsOfOwnStories: BySide = [
  d({
    en: 'Show why it’s worth the price.',
    sv: 'Visa varför det är värt priset.',
    ru: 'Показать, что это стоит своих денег.',
  }),
  d({
    en: 'Make sure it works and you can afford it.',
    sv: 'Se till att det funkar och att ni har råd.',
    ru: 'Убедиться, что всё работает и денег хватит.',
  }),
];
export const showWorth = d({
  en: 'Show how this could be worth {{value}} a year.',
  sv: 'Visa hur det kan bli värt {{value}} per år.',
  ru: 'Покажите, откуда возьмётся выгода в {{value}} за год.',
});
export const worksForEveryone = d({
  en: 'Make sure it works for everyone and fits your budget.',
  sv: 'Se till att det fungerar för alla och ryms i budgeten.',
  ru: 'Проверьте, что это сработает для всех и денег хватит.',
});
/** The rescue puzzle starts at this turn, and its own advice replaces the usual news. */
export const PUZZLE_START = 4;
export const thePrice = d({ en: 'the price', sv: 'priset', ru: 'цена' });
export const blockerNames: Readonly<Record<Blocker, Text>> = {
  proof: d({ en: 'proof', sv: 'bevis', ru: 'факты' }),
  offer: d({ en: 'a price', sv: 'ett pris', ru: 'цена' }),
  budget: thePrice,
  floor: thePrice,
  security: riskNames[BUYER],
  delivery: riskNames[SELLER],
  trust: d({ en: 'trust', sv: 'förtroendet', ru: 'доверие' }),
};
