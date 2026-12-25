import type { CSSProperties, ReactElement } from 'react';

import { stories } from '../../engine';
import { SELLER } from '../../engine/codes';
import { useT } from '../../i18n';
import type { Translate } from '../../i18n';
import { openDialog } from '../game/app';
import { openSetup, quickGame, resumeMatch } from '../game/match';
import { closed } from '../game/progress';
import { StackArt } from '../parts/Art';
import { Icon } from '../parts/Icon';
import { common, stackName } from '../texts/common';
import { storyTitle } from '../texts/stories';
import { text, SHOWN_STACKS } from './HomeScreen.config';

export const progressText = (t: Translate): string =>
  `${t(text.storiesClosed)}: ${closed().length} / ${stories.length}`;

function ShowCard({ stack, place }: { stack: number; place: number }): ReactElement {
  const { t } = useT();
  const style: CSSProperties = {
    ...{ '--slot': place, '--rise': place * place },
    zIndex: 5 - Math.abs(place),
  };
  return (
    <div className={`card suit${stack}`} style={style}>
      <StackArt side={SELLER} stack={stack} />
      <div className="paper">
        {place === 0 ? (
          <>
            <div className="suit">{stackName(t, SELLER, stack)}</div>
            <strong>{t(text.cardName)}</strong>
            <span>“{t(text.cardLine)}”</span>
          </>
        ) : (
          <div className="foil">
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
    <section className="startHall">
      <div className="menuCopy">
        <div className="kicker">
          <Icon name="star" size={15} />
          {t(text.kicker)}
        </div>
        <h1>
          {t(text.heading)}
          <em>.</em>
        </h1>
        <p>{t(text.lead)}</p>
        <div className="menuChoices">
          <button data-act="quick" className="primary" onClick={quickGame}>
            <Icon name="play" size={18} />
            {t(common.playNow)}
          </button>
          {resumable !== null && (
            <button data-act="resumeGame" className="secondary resumeGame" onClick={resumeMatch}>
              <Icon name="history" size={18} />
              {t(text.continueGame)} · {storyTitle(t, resumable)}
            </button>
          )}
          <button data-act="setup" className="secondary" onClick={openSetup}>
            <Icon name="slider" size={18} />
            {t(text.moreWays)}
          </button>
          <button
            data-act="guide"
            className="secondary"
            onClick={() => openDialog({ kind: 'guide' })}
          >
            <Icon name="help" />
            {t(common.howToPlay)}
          </button>
        </div>
        {closed().length > 0 && <p className="progress">{progressText(t)}</p>}
      </div>
      <div className="showHand" aria-hidden="true">
        <div className="medallion" />
        {SHOWN_STACKS.map((stack, k) => (
          <ShowCard key={stack} stack={stack} place={k - 2} />
        ))}
      </div>
    </section>
  );
}
