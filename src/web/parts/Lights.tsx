import type { ReactElement } from 'react';

import { cx } from '#css';
import { lampLight, lampRow } from '#recipes';
import { at, lights, visible } from '#engine';
import type { MatchView, Side } from '#engine';
import { useT } from '#i18n';
import type { Translate } from '#i18n';
import { lightNames, lightRules, lightStates } from '@/texts/common';
import { SHAPES, STATES } from './Lights.config';
import * as styles from './Lights.styles';

function Lamp({ value, light }: { value: number; light: number }): ReactElement {
  return (
    <i data-light={value} className={lampLight({ state: at(STATES, value) })}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={at(SHAPES, light)} />
      </svg>
    </i>
  );
}
const describe = (t: Translate, value: number, light: number): string =>
  `${t(at(lightNames, light))}: ${t(at(lightStates, value))}`;

interface LampsProps {
  values: readonly number[];
  className?: string;
}
/** The four lights without their names. */
export function Lamps({ values, className }: LampsProps): ReactElement {
  const { t } = useT();
  return (
    <span className={cx(lampRow(), className)}>
      {values.map((value, light) => (
        <Lamp key={light} value={value} light={light} />
      ))}
      <span data-spoken className={styles.spoken}>
        {values.map((value, light) => describe(t, value, light)).join(', ')}
      </span>
    </span>
  );
}

export function LightRow({ match, side }: { match: MatchView; side: Side }): ReactElement {
  const { t } = useT();
  return (
    <div data-part="lights" className={styles.row}>
      {lights(visible(match, side)).map((value, light) => (
        <span key={light} className={styles.light} title={describe(t, value, light)}>
          <Lamp value={value} light={light} />
          {t(at(lightNames, light))}
          <span data-spoken className={styles.spoken}>
            : {t(at(lightStates, value))}
          </span>
        </span>
      ))}
    </div>
  );
}

export function LightRules(): ReactElement {
  const { t } = useT();
  return (
    <>
      <Lamps values={[1, 1, 1, 1]} /> {t(lightRules)}
    </>
  );
}
