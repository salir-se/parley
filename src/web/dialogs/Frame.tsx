import type { ReactElement, ReactNode } from 'react';

import { cx } from '../../styled-system/css';
import { useT } from '../../i18n';
import { closeDialog } from '../game/app';
import { Icon } from '../parts/Icon';
import * as styles from './Frame.styles';
import { closeLabel } from './Frame.config';

interface FrameProps {
  title: string;
  look?: 'plain' | 'guide';
  children: ReactNode;
}
/** The title and the close button of every dialog. */
export function Frame({ title, look = 'plain', children }: FrameProps): ReactElement {
  const { t } = useT();
  return (
    <>
      <div className={cx('flex line', styles.titleRow({ look }))}>
        <h2 id="modalHeading" className={styles.heading({ look })}>
          {title}
        </h2>
        <button
          data-act="dismiss"
          className={cx('mini', styles.closeButton({ look }))}
          aria-label={t(closeLabel)}
          onClick={closeDialog}
        >
          <Icon name="close" size={22} />
        </button>
      </div>
      {children}
    </>
  );
}
