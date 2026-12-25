// The first and the last page: a shirt deal with both limits in the open, and how it ends.
import { useState } from 'react';
import type { ReactElement } from 'react';

import { ACCEPT } from '../../../engine';
import type { Side } from '../../../engine';
import { BUYER, Kind, SELLER } from '../../../engine/codes';
import { useT } from '../../../i18n';
import type { Text } from '../../../i18n';
import { PersonArt, StackArt } from '../../parts/Art';
import { Icon } from '../../parts/Icon';
import { Rich } from '../../parts/Rich';
import { fullNames, money, sideNames, stackName } from '../../texts/common';
import { cardName } from '../../texts/dialogue';
import * as styles from './DealPages.styles';
import { smallText } from './shared.styles';
import { goal, quotes, offers, finish, steps } from './DealPages.config';

export function PageTitle({ heading, lead }: { heading: Text; lead: Text }): ReactElement {
  const { t } = useT();
  return (
    <>
      <h3 className={styles.title}>{t(heading)}</h3>
      <p className={styles.lead}>
        <Rich>{t(lead)}</Rich>
      </p>
    </>
  );
}

function Shirt(): ReactElement {
  return (
    <svg
      className={styles.shirt}
      aria-hidden="true"
      viewBox="0 0 100 96"
      fill="none"
      stroke="#f0c983"
      strokeWidth="2.5"
      strokeLinejoin="round"
    >
      <path
        fill="#165458"
        d="M37 9 23 14 4 35 21 49 29 40 29 86H71V40L79 49 96 35 77 14 63 9Q50 29 37 9Z"
      />
      <path d="M31 11Q50 39 69 11M29 79H71M10 29 26 43M90 29 74 43" />
      <path fill="#eec779" d="m50 33 4 10 11 4-11 5-4 10-4-10-11-5 11-4z" />
    </svg>
  );
}
function Player({ side }: { side: Side }): ReactElement {
  const { t } = useT();
  return (
    <div className={styles.player}>
      <PersonArt side={side} className={styles.playerPicture} />
      <div>
        <small className={smallText}>{t(sideNames[side])}</small>
        <strong className={styles.playerName}>{fullNames[side]}</strong>
        <p className={styles.playerWords}>
          <Rich>{t(quotes[side])}</Rich>
        </p>
      </div>
    </div>
  );
}
export function GoalPage(): ReactElement {
  const { t } = useT();
  const [bid, setBid] = useState<number | null>(null);
  const offer = offers.find(({ price }) => price === bid);
  const isFair = offer?.isFair ?? false;
  return (
    <>
      <PageTitle heading={goal.heading} lead={goal.lead} />
      <div className={styles.players}>
        <Player side={SELLER} />
        <Shirt />
        <Player side={BUYER} />
      </div>
      <div className={styles.priceRow}>
        <b className={styles.priceQuestion}>{t(goal.pickPrice)}</b>
        <div className={styles.prices}>
          {offers.map(({ price }, k) => (
            <button
              key={price}
              data-act="lessonPrice"
              data-n={k}
              className={styles.price}
              aria-pressed={price === bid}
              onClick={() => setBid(price)}
            >
              {money(t, price)}
            </button>
          ))}
        </div>
      </div>
      <div
        role="status"
        data-part="verdict"
        data-good={isFair}
        className={styles.tip({ tone: isFair ? 'good' : 'plain' })}
      >
        <Icon name={isFair ? 'check' : 'coach'} size={20} />
        {t(offer?.result ?? goal.hint)}
      </div>
    </>
  );
}

export function FinishPage(): ReactElement {
  const { t } = useT();
  return (
    <>
      <PageTitle heading={finish.heading} lead={finish.lead} />
      <div data-part="steps" className={styles.steps}>
        {steps.map(({ side, stack, text }, k) => (
          <div key={k} className={styles.step}>
            <StackArt
              side={side}
              stack={stack}
              className={styles.stepPicture({ isLow: stack === Kind.sign })}
            />
            <b className={styles.stepName}>
              {k + 1} · {side === BUYER ? cardName(t, side, ACCEPT) : stackName(t, side, stack)}
            </b>
            <p className={styles.stepWords}>{t(text)}</p>
          </div>
        ))}
      </div>
      <div className={styles.tip()}>
        <Icon name="target" size={22} />
        <div>
          <Rich>{t(finish.limits)}</Rich>
        </div>
      </div>
      <p className={styles.hook}>
        <Rich>{t(finish.score)}</Rich>
      </p>
    </>
  );
}
