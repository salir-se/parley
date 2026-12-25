import { d } from '../../i18n';
import type { Text } from '../../i18n';

export const text = {
  rules: d({ en: 'Rules on one page', sv: 'Reglerna på en sida', ru: 'Правила на одной странице' }),
  playerGuide: d({ en: 'Player guide', sv: 'Spelguide', ru: 'Правила игры' }),
  back: d({ en: '← Back', sv: '← Tillbaka', ru: '← Назад' }),
};
export const pageNames: readonly Text[] = [
  d({ en: 'The goal', sv: 'Målet', ru: 'Цель' }),
  d({ en: 'Board tour', sv: 'Spelbordet', ru: 'Игровой стол' }),
  d({ en: 'Try a turn', sv: 'Prova ett drag', ru: 'Пробный ход' }),
  d({ en: 'Plan ahead', sv: 'Planera', ru: 'План' }),
  d({ en: 'How to win', sv: 'Så vinner ni', ru: 'Как победить' }),
];
