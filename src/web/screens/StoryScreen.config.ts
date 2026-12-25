import { d } from '../../i18n';
import type { BySide } from '../texts/common';

export const text = {
  watchInvitation: d({
    en: 'Can Alex win Maya over?',
    sv: 'Kan Alex vinna över Maya?',
    ru: 'Сможет ли Алекс убедить Майю?',
  }),
  watch: d({ en: 'Watch the game', sv: 'Se spelet', ru: 'Смотреть игру' }),
  talk: d({ en: 'Let’s talk', sv: 'Nu pratar vi', ru: 'Начать разговор' }),
};
export const invitations: BySide = [
  d({
    en: 'You’re Alex. Maya isn’t sure yet. Pick a card and answer her.',
    sv: 'Du är Alex. Maya tvekar. Välj ett kort och svara henne.',
    ru: 'Вы — Алекс. Майя пока сомневается. Выберите карту и ответьте ей.',
  }),
  d({
    en: 'You’re Maya. Alex talks first, then it’s your turn.',
    sv: 'Du är Maya. Alex börjar prata, sedan är det din tur.',
    ru: 'Вы — Майя. Сначала говорит Алекс, потом вы.',
  }),
];
