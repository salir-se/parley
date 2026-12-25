import type { ReactElement, ReactNode } from 'react';

import { d, useT } from '../../i18n';
import { closeDialog } from '../game/app';
import { Icon } from '../parts/Icon';

const closeLabel = d({ en: 'Close', sv: 'Stäng', ru: 'Закрыть' });

/** The title and the close button of every dialog. */
export function Frame({ title, children }: { title: string; children: ReactNode }): ReactElement {
  const { t } = useT();
  return (
    <>
      <div className="flex line">
        <h2 id="modalHeading">{title}</h2>
        <button
          data-act="dismiss"
          className="mini"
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
