import type { ReactElement } from 'react';

import { cx } from '../../styled-system/css';
import { at, lights, visible } from '../../engine';
import type { MatchView, Side } from '../../engine';
import { useT } from '../../i18n';
import type { Translate } from '../../i18n';
import { lightNames, lightRules, lightStates } from '../texts/common';
import { SHAPES } from './Lights.config';

function Lamp({ value, light }: { value: number; light: number }): ReactElement {
  return (
    <i className={`lamp l${value}`}>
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
    <span className={cx('lamps', className)}>
      {values.map((value, light) => (
        <Lamp key={light} value={value} light={light} />
      ))}
      <span className="sr">
        {values.map((value, light) => describe(t, value, light)).join(', ')}
      </span>
    </span>
  );
}

export function LightRow({ match, side }: { match: MatchView; side: Side }): ReactElement {
  const { t } = useT();
  return (
    <div className="lightRow">
      {lights(visible(match, side)).map((value, light) => (
        <span key={light} className="lightItem" title={describe(t, value, light)}>
          <Lamp value={value} light={light} />
          {t(at(lightNames, light))}
          <span className="sr">: {t(at(lightStates, value))}</span>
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
