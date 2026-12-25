import { d } from '../../i18n';

export const text = {
  sayYes: d({ en: 'Say yes', sv: 'Säg ja', ru: 'Согласие' }),
  luck: d({ en: 'Luck card', sv: 'Turkort', ru: 'Удача' }),
  youSay: d({ en: 'You say', sv: 'Du säger', ru: 'Вы говорите' }),
  answers: d({ en: 'answers', sv: 'svarar', ru: 'отвечает' }),
  percent: d({ en: '{{share}}%', sv: '{{share}} %', ru: '{{share}}%' }),
};
// The planner numbers its options: the five stacks, luck cards, and then these.
export const LISTEN_OPTION = 6;
export const LEAVE_OPTION = 8;
