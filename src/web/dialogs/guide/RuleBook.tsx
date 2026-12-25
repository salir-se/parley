import { Fragment } from 'react';
import type { ReactElement } from 'react';

import { useT } from '../../../i18n';
import type { Text } from '../../../i18n';
import { Rich } from '../../parts/Rich';
import { common } from '../../texts/common';
import { ruleSections } from '../../texts/rules';

function Items({ items }: { items: readonly Text[] }): ReactElement {
  const { t } = useT();
  return (
    <>
      {items.map((item, k) => (
        <li key={k}>
          <Rich>{t(item)}</Rich>
        </li>
      ))}
    </>
  );
}

export function RuleBook({ onReturn }: { onReturn: () => void }): ReactElement {
  const { t } = useT();
  const returnLabel = `← ${t(common.howToPlay)}`;
  return (
    <div className="gBook">
      {/* The button that opened this page is gone, so the focus moves here. */}
      <button autoFocus data-act="lessonReturn" className="gold" onClick={onReturn}>
        {returnLabel}
      </button>
      {ruleSections.map(({ heading, text, steps, points }, k) => (
        <Fragment key={k}>
          <h3>{t(heading)}</h3>
          {text && (
            <p>
              <Rich>{t(text)}</Rich>
            </p>
          )}
          {steps && (
            <ol>
              <Items items={steps} />
            </ol>
          )}
          {points && (
            <ul>
              <Items items={points} />
            </ul>
          )}
        </Fragment>
      ))}
      <button data-act="lessonReturn" className="secondary" onClick={onReturn}>
        {returnLabel}
      </button>
    </div>
  );
}
