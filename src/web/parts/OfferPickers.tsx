import type { ReactElement } from 'react';

import { cash } from '../../engine';
import type { MatchView } from '../../engine';
import { useT } from '../../i18n';
import { changeDraft } from '../game/app';
import type { Draft } from '../game/types';
import { common, money, paymentNames } from '../texts/common';
import { PRICE_STEPS } from './OfferPickers.config';

interface PricePickerProps {
  match: MatchView;
  draft: Draft;
  label: string;
}
export function PricePicker({ match, draft, label }: PricePickerProps): ReactElement {
  const { t } = useT();
  return (
    <select
      data-dpick="rate"
      aria-label={label}
      value={draft.rate}
      onChange={(event) => changeDraft({ rate: Number(event.target.value) })}
    >
      {PRICE_STEPS.map((rate) => (
        <option key={rate} value={rate}>
          {money(t, cash(match, rate))}
        </option>
      ))}
    </select>
  );
}
export function TermsPicker({ draft }: { draft: Draft }): ReactElement {
  const { t } = useT();
  return (
    <select
      data-dpick="term"
      aria-label={t(common.terms)}
      value={draft.term}
      onChange={(event) => changeDraft({ term: Number(event.target.value) })}
    >
      {paymentNames.map((name, term) => (
        <option key={term} value={term}>
          {t(name)}
        </option>
      ))}
    </select>
  );
}
