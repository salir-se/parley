import type { ReactElement } from 'react';

import { at, lights, visible } from '../../engine';
import type { MatchView, Side } from '../../engine';
import { useT } from '../../i18n';
import type { Translate } from '../../i18n';
import { lightNames, lightRules, lightStates } from '../texts/common';

/** Proof, price, trust and calm. All four must be fine before anyone can sign. */
const SHAPES = [
  'M4 12l5 5L20 6',
  'M12 3v18M16 7q-2-2-5-1.5t-3 3 3 3.200 4 1.300 1.500 3.700-4 2.300-5-1.800',
  'M12 20C3 13 4 5 8.500 5 11 5 12 8 12 8s1-3 3.500-3C20 5 21 13 12 20Z',
  'M12 3l8 3v6q0 6-8 9-8-3-8-9V6Z',
];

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

/** The four lights without their names. */
export function Lamps({ values }: { values: readonly number[] }): ReactElement {
  const { t } = useT();
  return (
    <span className="lamps">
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
