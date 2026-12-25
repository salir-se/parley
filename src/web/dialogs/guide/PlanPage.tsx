// A small version of the planning tree, with made-up scores for the shirt deal.
import { Fragment, useState } from 'react';
import type { ReactElement } from 'react';

import { cx } from '#css';
import { scoreBadge } from '#recipes';
import { at } from '#engine';
import { SELLER } from '#engine/codes';
import { useT } from '#i18n';
import { StackArt } from '@/parts/Art';
import { Lamps, LightRules } from '@/parts/Lights';
import { gradeOf } from '@/screens/tree-layout';
import { common, stackName } from '@/texts/common';
import { PageTitle } from './DealPages';
import * as styles from './PlanPage.styles';
import { mayaAsks } from './PracticePage.config';
import { smallText } from './shared.styles';
import { text, choices, parts, talks } from './PlanPage.config';
import type { ExampleTalk } from './PlanPage.config';

function TalkLine({ talk }: { talk: ExampleTalk }): ReactElement {
  const { t } = useT();
  const { style, title, turns, end } = talk;
  return (
    <div className={styles.talk}>
      <h5 className={styles.talkName({ style })}>{t(title)}</h5>
      <div className={styles.turns}>
        {turns.map(({ stack, lights }, k) => (
          <Fragment key={k}>
            <div className={styles.turn}>
              <Lamps values={lights} className={styles.turnLights()} />
              <b className={styles.turnName()}>{stackName(t, SELLER, stack)}</b>
              <small className={styles.turnPlayer}>{t(common.you)}</small>
            </div>
            <span className={styles.arrow} aria-hidden="true">
              →
            </span>
          </Fragment>
        ))}
        <div className={styles.turn}>
          <Lamps values={end.lights} className={styles.turnLights({ end: end.style })} />
          <b className={styles.turnName({ end: end.style })}>{t(end.name)}</b>
          <small className={styles.turnPlayer}>Maya</small>
        </div>
      </div>
    </div>
  );
}

function Verdict({ plan }: { plan: number | null }): ReactElement {
  const { t } = useT();
  if (plan === null) {
    return <>{t(text.pickFirst)}</>;
  }
  const { score, verdict } = at(choices, plan);
  return (
    <>
      <b>
        {stackName(t, SELLER, plan)} · {score}.
      </b>{' '}
      {t(verdict)} <small className={smallText}>{t(text.exampleNumbers)}</small>
    </>
  );
}

interface PlanOptionProps {
  stack: number;
  score: number;
  isScored: boolean;
  isChosen: boolean;
  onChoose: (stack: number) => void;
}
function PlanOption({ stack, score, isScored, isChosen, onChoose }: PlanOptionProps): ReactElement {
  const { t } = useT();
  return (
    <button
      data-act="lessonPlan"
      data-n={stack}
      className={styles.option}
      aria-pressed={isChosen}
      onClick={() => onChoose(stack)}
    >
      <StackArt side={SELLER} stack={stack} className={styles.optionPicture} />
      <b className={styles.optionName}>{stackName(t, SELLER, stack)}</b>
      <em
        data-part="score"
        className={cx(
          scoreBadge({ grade: isScored ? gradeOf({ v: score }) : 'hidden' }),
          styles.optionScore,
        )}
      >
        {isScored ? score : '?'}
      </em>
    </button>
  );
}

export function PlanPage(): ReactElement {
  const { t } = useT();
  // The first pick is the player's own guess, so the scores stay hidden until then.
  const [plan, setPlan] = useState<number | null>(null);
  const isScored = plan !== null;
  return (
    <>
      <PageTitle heading={text.heading} lead={text.lead} />
      <div className={styles.example}>
        <p className={styles.maya}>
          Maya: <q className={styles.quote}>{t(mayaAsks)}</q> {t(text.whatWouldYouSay)}
        </p>
        <div className={styles.options}>
          {choices.map(({ score }, stack) => (
            <PlanOption
              key={stack}
              stack={stack}
              score={score}
              isScored={isScored}
              isChosen={stack === plan}
              onChoose={setPlan}
            />
          ))}
        </div>
        <div className={styles.verdict} role="status">
          <div>
            <Verdict plan={plan} />
          </div>
        </div>
      </div>
      <ol className={styles.parts}>
        {parts.map(({ name, words }, k) => (
          <li key={k} className={styles.part}>
            <i className={styles.partNumber}>{k + 1}</i>
            <div>
              <b className={styles.partName}>{t(name)}</b> {t(words)}
            </div>
          </li>
        ))}
      </ol>
      <h4 className={styles.lightsHeading}>{t(common.fourLights)}</h4>
      <p className={styles.lightsWords}>
        <LightRules />
      </p>
      <div className={styles.talks}>
        {talks.map((talk) => (
          <TalkLine key={talk.style} talk={talk} />
        ))}
      </div>
    </>
  );
}
