import { d } from '../../i18n';
import type { Text } from '../../i18n';

/** Awards are saved as one number, with one bit for each award in this order. */
export const awardNames: readonly Text[] = [
  d({ en: 'Deal maker', sv: 'Avtal klart', ru: 'Сделка' }),
  d({ en: 'Fair split', sv: 'Jämn fördelning', ru: 'Честный раздел' }),
  d({ en: 'Four cards or fewer', sv: 'Högst fyra kort', ru: 'До четырёх карт' }),
  d({ en: 'Crisis averted', sv: 'Kris avvärjd', ru: 'Кризис спасён' }),
  d({ en: 'Both on time', sv: 'Båda i tid', ru: 'Оба в срок' }),
  d({ en: 'Mutual trust', sv: 'Ömsesidigt förtroende', ru: 'Взаимное доверие' }),
  d({ en: 'Detective', sv: 'Detektiv', ru: 'Детектив' }),
];
export const awardTexts: readonly Text[] = [
  d({ en: 'Sign a deal', sv: 'Skriv avtal', ru: 'Заключить сделку' }),
  d({ en: 'Each side gets at least 45%', sv: 'Minst 45 % var', ru: 'У каждого минимум 45%' }),
  d({
    en: 'Use at most four cards together',
    sv: 'Använd högst fyra kort ihop',
    ru: 'Использовать до четырёх карт на двоих',
  }),
  d({ en: 'Recover from a risk crisis', sv: 'Lös en riskkris', ru: 'Выйти из кризиса' }),
  d({
    en: 'Meet both bonus dates',
    sv: 'Klara båda bonusdatumen',
    ru: 'Успеть к обоим бонусным срокам',
  }),
  d({
    en: 'Finish with both trust levels at 65 or above',
    sv: 'Båda har minst 65 i förtroende',
    ru: 'Доверие каждой стороны от 65',
  }),
  d({
    en: 'Uncover three facts on one side',
    sv: 'Upptäck tre fakta på en sida',
    ru: 'Узнать три факта за одну сторону',
  }),
];
export const hasAward = (badges: number, award: number): boolean => Boolean(badges & (1 << award));
