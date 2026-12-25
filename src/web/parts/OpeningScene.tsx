// The public opening of a story. It is fixed by the story, so it never reads a hand, a private
// limit or a later price.
import type { ReactElement } from 'react';

import { AGAIN, at, cap, OVERCHARGED, prices, SIDES } from '#engine';
import type { MatchView, Side } from '#engine';
import { BUYER } from '#engine/codes';
import { fill, useT } from '#i18n';
import type { Text, Translate } from '#i18n';
import { common, fullNames, levelNames, money, sideNames } from '@/texts/common';
import type { BySide } from '@/texts/common';
import { levelOf, situationKind, situationOf } from '@/texts/situations';
import {
  openLine,
  ownStory,
  sellerTip,
  startingPrice,
  storyFacts,
  testResult,
} from '@/texts/stories';
import { Portrait } from './Art';
import { text, goals } from './OpeningScene.config';
import * as styles from './OpeningScene.styles';

/** What the seller offers before the match starts. */
export function openingOffer(t: Translate, story: number): string {
  const price = money(t, at(prices, story));
  const kind = situationKind(story);
  if (kind === OVERCHARGED) {
    return t(text.stay, { price });
  }
  if (kind === AGAIN) {
    return t(text.welcomeBack, { price });
  }
  const own = ownStory(story);
  return own
    ? fill(t, own.offer, { price })
    : `${testResult(t, story)} ${t(text.offer, { price })}`;
}

export const levelStars = (story: number): string => '★'.repeat(levelOf(story) + 1);
export const levelName = (story: number): Text => at(levelNames, levelOf(story));

function Speaker({
  side,
  isYou,
  line,
}: {
  side: Side;
  isYou: boolean;
  line: string;
}): ReactElement {
  const { t } = useT();
  return (
    <div className={styles.speaker}>
      <Portrait side={side} className={styles.picture} />
      <div>
        <div className={styles.identity}>
          <b className={styles.name}>{fullNames[side]}</b>
          <strong className={styles.role}>
            {t(sideNames[side])}
            {isYou && ` · ${t(common.you)}`}
          </strong>
        </div>
        <div className={styles.goal}>{t(goals[side])}</div>
        <blockquote className={styles.line}>“{line}”</blockquote>
      </div>
    </div>
  );
}
/** The mood is for everyone. The tip helps the person playing the seller. */
function SituationNote({ story, hasTip }: { story: number; hasTip: boolean }): ReactElement {
  const { t } = useT();
  const { name, mood } = situationOf(story);
  return (
    <div className={styles.situation}>
      <b className={styles.situationName}>{t(name)}</b>{' '}
      <span className={styles.level}>
        {levelStars(story)} {t(levelName(story))}
      </span>
      <p className={styles.mood}>
        {t(mood)}
        {hasTip && (
          <>
            {' '}
            <em className={styles.tip}>{sellerTip(t, story)}</em>
          </>
        )}
      </p>
    </div>
  );
}

interface OpeningSceneProps {
  match: Pick<MatchView, 'c' | 'limit' | 'story'>;
  /** The side of the person at the screen. Left out when nobody plays. */
  side?: Side | undefined;
}
export function OpeningScene({ match, side }: OpeningSceneProps): ReactElement {
  const { t } = useT();
  const story = match.c;
  const lines: BySide<string> = [openingOffer(t, story), openLine(t, story)];
  return (
    <section>
      <div className={styles.facts}>
        <b>
          {t(text.startingPrice)} · {startingPrice(t, story)}
        </b>
        <b>
          {t(text.rounds)} · {cap(match)}
        </b>
      </div>
      <p className={styles.about}>{storyFacts(t, story)}</p>
      {SIDES.map((k) => (
        <Speaker key={k} side={k} isYou={k === side} line={lines[k]} />
      ))}
      {match.story && <SituationNote story={story} hasTip={side !== BUYER} />}
    </section>
  );
}
