import type { ReactElement } from 'react';

import { at } from '../../engine';
import { useT } from '../../i18n';
import { awardNames, awardTexts, hasAward } from '../texts/awards';
import { Icon } from './Icon';
import * as styles from './Ribbons.styles';

/** The awards of one match. */
export function Ribbons({ badges }: { badges: number }): ReactElement {
  const { t } = useT();
  return (
    <div className={styles.ribbons}>
      {awardNames.map(
        (name, award) =>
          hasAward(badges, award) && (
            <span key={award} className={styles.ribbon} title={t(at(awardTexts, award))}>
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
    <div className={styles.split}>
      <div className={styles.sellerShare} style={{ width: `${sellerShare}%` }} />
    </div>
  );
}
