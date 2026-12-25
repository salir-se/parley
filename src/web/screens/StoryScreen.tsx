import type { ReactElement } from 'react';

import type { Side } from '../../engine';
import { SELLER } from '../../engine/codes';
import { d, useT } from '../../i18n';
import { takeSeat } from '../game/match';
import { Mode } from '../game/modes';
import type { Game } from '../game/types';
import { Icon } from '../parts/Icon';
import { OpeningScene } from '../parts/OpeningScene';
import { common } from '../texts/common';
import type { BySide } from '../texts/common';
import { storyTitle } from '../texts/stories';

const text = {
  watchInvitation: d({
    en: 'Can Alex win Maya over?',
    sv: 'Kan Alex vinna över Maya?',
    ru: 'Сможет ли Алекс убедить Майю?',
  }),
  watch: d({ en: 'Watch the game', sv: 'Se spelet', ru: 'Смотреть игру' }),
  talk: d({ en: 'Let’s talk', sv: 'Nu pratar vi', ru: 'Начать разговор' }),
};
const invitations: BySide = [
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

/** On a shared screen the seller reads the story first. When two AIs play, nobody has a side. */
function readerOf({ mode, seat }: Game): Side | undefined {
  if (mode === Mode.watchAi) {
    return undefined;
  }
  return mode === Mode.sharedScreen ? SELLER : seat;
}

/** The story, before the first card. */
export function StoryScreen({ game }: { game: Game }): ReactElement {
  const { t } = useT();
  const side = readerOf(game);
  return (
    <section className="caseSheet">
      <div className="seatTag">
        <Icon name="case" size={18} />
        {t(common.story)}
      </div>
      <h1>{storyTitle(t, game.s.c)}</h1>
      <OpeningScene match={game.s} side={side} />
      <div className="caseStart">
        <p>{t(side === undefined ? text.watchInvitation : invitations[side])}</p>
        <button data-act="takeSeat" className="primary" onClick={takeSeat}>
          <Icon name="play" size={16} />
          {t(side === undefined ? text.watch : text.talk)}
        </button>
      </div>
    </section>
  );
}
