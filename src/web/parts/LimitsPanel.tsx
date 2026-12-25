import type { ReactElement } from 'react';

import { cash } from '../../engine';
import type { MatchView, Secret, Side } from '../../engine';
import { BUYER } from '../../engine/codes';
import { at, priceFits } from '../../engine';
import { d, useT } from '../../i18n';
import type { Translate } from '../../i18n';
import {
  atLeast,
  atMost,
  common,
  firstNames,
  money,
  paymentNames,
  riskNames,
  trustNames,
} from '../texts/common';
import { Icon } from './Icon';

const text = {
  priceNow: d({ en: 'Price now', sv: 'Pris nu', ru: 'Цена сейчас' }),
  theirLimits: d({ en: 'Secret limits', sv: 'Hemliga gränser', ru: 'Тайные границы' }),
  wish: d({ en: 'Wish', sv: 'Önskar', ru: 'Желание' }),
};

interface Limit {
  name: string;
  value: string | number;
  limit: string;
  isBroken: boolean;
}
/** The player's three secret limits, and whether the talk is still inside them. */
function limitsOf(t: Translate, match: MatchView, side: Side, secret: Secret): Limit[] {
  const { rate, risk, trust } = match;
  const priceLimit = money(t, cash(match, secret.money));
  return [
    {
      name: t(text.priceNow),
      value: money(t, cash(match)),
      limit: side === BUYER ? atMost(t, priceLimit) : atLeast(t, priceLimit),
      isBroken: !priceFits(side, rate, secret.money),
    },
    {
      name: t(riskNames[side]),
      value: risk[side],
      limit: atMost(t, secret.risk),
      isBroken: risk[side] > secret.risk,
    },
    {
      name: t(trustNames[side]),
      value: trust[side],
      limit: atLeast(t, secret.trust),
      isBroken: trust[side] < secret.trust,
    },
  ];
}

interface LimitsPanelProps {
  match: MatchView;
  side: Side;
  /** Whether these are the limits of the person at the screen, during a match. */
  isOwn: boolean;
}
export function LimitsPanel({ match, side, isOwn }: LimitsPanelProps): ReactElement | null {
  const { t } = useT();
  const secret = match.secret[side];
  if (!secret) {
    return null;
  }
  return (
    <div className="mandate">
      <div className="flex line">
        <b>{isOwn ? t(common.secretLimits) : `${t(text.theirLimits)} · ${firstNames[side]}`}</b>
        <Icon name="target" size={18} />
      </div>
      {limitsOf(t, match, side, secret).map(({ name, value, limit, isBroken }) => (
        <div key={name} className={`meter ${isBroken ? 'danger' : ''}`}>
          <span>{name}</span>
          <b>{value}</b>
          <small>{limit}</small>
        </div>
      ))}
      <div className="wish">
        <Icon name="star" size={13} />
        {t(text.wish)}: {t(at(paymentNames, secret.priority))}
        <br />
        {t(common.bonusTime)} {secret.by}
      </div>
    </div>
  );
}
