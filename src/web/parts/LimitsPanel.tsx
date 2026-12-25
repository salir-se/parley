import type { ReactElement } from 'react';

import { cx } from '#css';
import { layoutRow } from '#recipes';
import { cash } from '#engine';
import type { MatchView, Secret, Side } from '#engine';
import { BUYER } from '#engine/codes';
import { at, priceFits } from '#engine';
import { useT } from '#i18n';
import type { Translate } from '#i18n';
import {
  atLeast,
  atMost,
  common,
  firstNames,
  money,
  paymentNames,
  riskNames,
  trustNames,
} from '@/texts/common';
import { Icon } from './Icon';
import { text } from './LimitsPanel.config';
import * as styles from './LimitsPanel.styles';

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
  isCompact?: boolean;
}
export function LimitsPanel(props: LimitsPanelProps): ReactElement | null {
  const { match, side, isOwn, isCompact = false } = props;
  const { t } = useT();
  const secret = match.secret[side];
  if (!secret) {
    return null;
  }
  return (
    <div className={styles.panel({ isCompact })}>
      <div className={cx(layoutRow({ isSpread: true }), styles.title)}>
        <b>{isOwn ? t(common.secretLimits) : `${t(text.theirLimits)} · ${firstNames[side]}`}</b>
        <Icon name="target" size={18} />
      </div>
      {limitsOf(t, match, side, secret).map(({ name, value, limit, isBroken }) => (
        <div
          key={name}
          data-part="limit"
          data-broken={isBroken}
          className={styles.limit({ isCompact, isBroken })}
        >
          <span>{name}</span>
          <b>{value}</b>
          <small className={styles.range({ isBroken })}>{limit}</small>
        </div>
      ))}
      <div className={styles.wish}>
        <Icon name="star" size={13} />
        {t(text.wish)}: {t(at(paymentNames, secret.priority))}
        <br />
        {t(common.bonusTime)} {secret.by}
      </div>
    </div>
  );
}
