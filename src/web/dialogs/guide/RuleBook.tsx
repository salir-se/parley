import type { ReactElement } from 'react';

import { buttonLook } from '#recipes';
import { useT } from '#i18n';
import type { Text } from '#i18n';
import { Rich } from '@/parts/Rich';
import { common } from '@/texts/common';
import { ruleSections } from '@/texts/rules';
import type { RuleSection } from '@/texts/rules';
import * as styles from './RuleBook.styles';

function Items({ items }: { items: readonly Text[] }): ReactElement {
  const { t } = useT();
  return (
    <>
      {items.map((item, k) => (
        <li key={k} className={styles.item}>
          <Rich>{t(item)}</Rich>
        </li>
      ))}
    </>
  );
}

function Section({ section }: { section: RuleSection }): ReactElement {
  const { t } = useT();
  const { heading, text, steps, points } = section;
  return (
    <>
      <h3>{t(heading)}</h3>
      {text && (
        <p className={styles.paragraph}>
          <Rich>{t(text)}</Rich>
        </p>
      )}
      {steps && (
        <ol className={styles.list}>
          <Items items={steps} />
        </ol>
      )}
      {points && (
        <ul className={styles.list}>
          <Items items={points} />
        </ul>
      )}
    </>
  );
}

export function RuleBook({ onReturn }: { onReturn: () => void }): ReactElement {
  const { t } = useT();
  const returnLabel = `← ${t(common.howToPlay)}`;
  return (
    <div className={styles.book}>
      {/* The button that opened this page is gone, so the focus moves here. */}
      <button
        autoFocus
        data-act="lessonReturn"
        className={buttonLook({ look: 'text' })}
        onClick={onReturn}
      >
        {returnLabel}
      </button>
      {ruleSections.map((section, k) => (
        <Section key={k} section={section} />
      ))}
      <button
        data-act="lessonReturn"
        className={buttonLook({ look: 'secondary' })}
        onClick={onReturn}
      >
        {returnLabel}
      </button>
    </div>
  );
}
