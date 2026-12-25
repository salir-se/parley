import type { ReactElement } from 'react';

import { cx } from '#css';
import { buttonLook } from '#recipes';
import type { Side } from '#engine';
import { SELLER } from '#engine/codes';
import { useT } from '#i18n';
import { takeSeat } from '@/game/match';
import { Mode } from '@/game/modes';
import type { Game } from '@/game/types';
import { Icon } from '@/parts/Icon';
import { OpeningScene } from '@/parts/OpeningScene';
import { common } from '@/texts/common';
import { storyTitle } from '@/texts/stories';
import { text, invitations } from './StoryScreen.config';
import * as styles from './StoryScreen.styles';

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
    <section className={styles.sheet}>
      <div className={styles.tag}>
        <Icon name="case" size={18} />
        {t(common.story)}
      </div>
      <h1 className={styles.title}>{storyTitle(t, game.s.c)}</h1>
      <OpeningScene match={game.s} side={side} />
      <div className={styles.start}>
        <p className={styles.invitation}>
          {t(side === undefined ? text.watchInvitation : invitations[side])}
        </p>
        <button
          data-act="takeSeat"
          className={cx(buttonLook({ look: 'primary' }), styles.startButton)}
          onClick={takeSeat}
        >
          <Icon name="play" size={16} />
          {t(side === undefined ? text.watch : text.talk)}
        </button>
      </div>
    </section>
  );
}
