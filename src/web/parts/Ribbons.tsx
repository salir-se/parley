import type { ReactElement } from 'react';

import { at } from '../../engine';
import { useT } from '../../i18n';
import { awardNames, awardTexts, hasAward } from '../texts/awards';
import { Icon } from './Icon';

/** The awards of one match. */
export function Ribbons({ badges }: { badges: number }): ReactElement {
  const { t } = useT();
  return (
    <div className="ribbons">
      {awardNames.map(
        (name, award) =>
          hasAward(badges, award) && (
            <span key={award} title={t(at(awardTexts, award))}>
              <Icon name="star" size={12} />
              {t(name)}
            </span>
          ),
      )}
    </div>
  );
}

export function SplitBar({ sellerShare }: { sellerShare: number }): ReactElement {
  return (
    <div className="split">
      <div style={{ width: `${sellerShare}%` }} />
    </div>
  );
}
