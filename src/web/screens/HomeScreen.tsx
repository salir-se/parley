import type { CSSProperties, ReactElement } from 'react';

import { cx } from '#css';
import { buttonLook, cardFrame, cardPaper, cardStack, kickerText } from '#recipes';
import { stories } from '#engine';
import { Kind, SELLER } from '#engine/codes';
import { useT } from '#i18n';
import type { Translate } from '#i18n';
import { openDialog } from '@/game/app';
import { openSetup, quickGame, resumeMatch } from '@/game/match';
import { closed } from '@/game/progress';
import { StackArt } from '@/parts/Art';
import { stackColour } from '@/parts/suit.styles';
import { Icon } from '@/parts/Icon';
import { common, stackName } from '@/texts/common';
import { storyTitle } from '@/texts/stories';
import { text, SHOWN_STACKS } from './HomeScreen.config';
import * as styles from './HomeScreen.styles';

export const progressText = (t: Translate): string =>
  `${t(text.storiesClosed)}: ${closed().length} / ${stories.length}`;

/** Where a stack's picture sits on the sheet. */
function rowOf(stack: number): 'top' | 'middle' | 'bottom' {
  if (stack === Kind.ask || stack === Kind.benefit) {
    return 'top';
  }
  return stack === Kind.sign ? 'bottom' : 'middle';
}
function ShowCard({ stack, place }: { stack: number; place: number }): ReactElement {
  const { t } = useT();
  const style: CSSProperties = {
    ...{ '--slot': place, '--rise': place * place },
    zIndex: 5 - Math.abs(place),
  };
  return (
    <div className={cx(cardFrame(), stackColour(stack), styles.card)} style={style}>
      <StackArt side={SELLER} stack={stack} className={styles.picture({ row: rowOf(stack) })} />
      <div className={cx(cardPaper(), styles.paper)}>
        {place === 0 ? (
          <>
            <div className={cx(cardStack(), styles.stack)}>{stackName(t, SELLER, stack)}</div>
            <strong className={styles.cardName}>{t(text.cardName)}</strong>
            <span className={styles.cardLine}>“{t(text.cardLine)}”</span>
          </>
        ) : (
          <div className={styles.star}>
            <Icon name="star" size={36} />
          </div>
        )}
      </div>
    </div>
  );
}

/** `resumable` is the story of a match that is not over yet. */
export function HomeScreen({ resumable }: { resumable: number | null }): ReactElement {
  const { t } = useT();
  return (
    <section data-part="start" className={styles.start}>
      <div className={styles.copy}>
        <div className={cx(kickerText(), styles.kicker)}>
          <Icon name="star" size={15} />
          {t(text.kicker)}
        </div>
        <h1 className={styles.title}>
          {t(text.heading)}
          <em className={styles.fullStop}>.</em>
        </h1>
        <p className={styles.text}>{t(text.lead)}</p>
        <div className={styles.choices}>
          <button
            data-act="quick"
            className={cx(buttonLook({ look: 'primary' }), styles.playButton)}
            onClick={quickGame}
          >
            <Icon name="play" size={18} />
            {t(common.playNow)}
          </button>
          {resumable !== null && (
            <button
              data-act="resumeGame"
              className={cx(buttonLook({ look: 'secondary' }), styles.resumeButton)}
              onClick={resumeMatch}
            >
              <Icon name="history" size={18} />
              {t(text.continueGame)} · {storyTitle(t, resumable)}
            </button>
          )}
          <button
            data-act="setup"
            className={cx(buttonLook({ look: 'secondary' }), styles.choiceButton)}
            onClick={openSetup}
          >
            <Icon name="slider" size={18} />
            {t(text.moreWays)}
          </button>
          <button
            data-act="guide"
            className={cx(buttonLook({ look: 'secondary' }), styles.choiceButton)}
            onClick={() => openDialog({ kind: 'guide' })}
          >
            <Icon name="help" />
            {t(common.howToPlay)}
          </button>
        </div>
        {closed().length > 0 && <p className={styles.text}>{progressText(t)}</p>}
      </div>
      <div className={styles.hand} aria-hidden="true">
        <div className={styles.medallion} />
        {SHOWN_STACKS.map((stack, k) => (
          <ShowCard key={stack} stack={stack} place={k - 2} />
        ))}
      </div>
    </section>
  );
}
