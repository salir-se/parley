// The help. It uses made-up prices and example hands only, and never reads a live match.
import { useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';

import { at } from '../../engine';
import type { Side } from '../../engine';
import { d, useT } from '../../i18n';
import type { Text } from '../../i18n';
import { closeDialog } from '../game/app';
import { quickGame } from '../game/match';
import { Icon } from '../parts/Icon';
import { common } from '../texts/common';
import { Frame } from './Frame';
import { FinishPage, GoalPage } from './guide/DealPages';
import { PlanPage } from './guide/PlanPage';
import { PracticePage } from './guide/PracticePage';
import { RuleBook } from './guide/RuleBook';
import { TourPage } from './guide/TourPage';

const text = {
  rules: d({ en: 'Rules on one page', sv: 'Reglerna på en sida', ru: 'Правила на одной странице' }),
  playerGuide: d({ en: 'Player guide', sv: 'Spelguide', ru: 'Правила игры' }),
  back: d({ en: '← Back', sv: '← Tillbaka', ru: '← Назад' }),
};
const pageNames: readonly Text[] = [
  d({ en: 'The goal', sv: 'Målet', ru: 'Цель' }),
  d({ en: 'Board tour', sv: 'Spelbordet', ru: 'Игровой стол' }),
  d({ en: 'Try a turn', sv: 'Prova ett drag', ru: 'Пробный ход' }),
  d({ en: 'Plan ahead', sv: 'Planera', ru: 'План' }),
  d({ en: 'How to win', sv: 'Så vinner ni', ru: 'Как победить' }),
];
const PAGES = [GoalPage, TourPage, PracticePage, PlanPage, FinishPage];

interface FooterProps {
  page: number;
  isAtMenu: boolean;
  onTurn: (page: number) => void;
  onOpenRules: () => void;
}
function Footer({ page, isAtMenu, onTurn, onOpenRules }: FooterProps): ReactElement {
  const { t } = useT();
  const next = pageNames[page + 1];
  const lastButton = isAtMenu ? (
    <button data-act="quick" className="primary" onClick={quickGame}>
      <Icon name="play" size={16} />
      {t(common.playNow)}
    </button>
  ) : (
    <button data-act="dismiss" className="primary" onClick={closeDialog}>
      {t(common.backToGame)}
    </button>
  );
  return (
    <div className="gFoot">
      <button data-act="lessonBook" className="gold" onClick={onOpenRules}>
        <Icon name="cards" size={17} />
        {t(text.rules)}
      </button>
      <div>
        {page > 0 && (
          <button
            data-act="lessonPage"
            data-n={page - 1}
            className="secondary"
            onClick={() => onTurn(page - 1)}
          >
            {t(text.back)}
          </button>
        )}
        {next ? (
          <button
            data-act="lessonPage"
            data-n={page + 1}
            className="primary"
            onClick={() => onTurn(page + 1)}
          >
            {t(next)} →
          </button>
        ) : (
          lastButton
        )}
      </div>
    </div>
  );
}

interface GuideDialogProps {
  /** The board tour starts from this side. */
  side: Side;
  isAtMenu: boolean;
}
export function GuideDialog({ side, isAtMenu }: GuideDialogProps): ReactElement {
  const { t } = useT();
  const [page, setPage] = useState(0);
  const [isBookOpen, setIsBookOpen] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    top.current?.closest('dialog')?.scrollTo(0, 0);
  }, [page, isBookOpen]);

  if (isBookOpen) {
    return (
      <Frame title={t(text.playerGuide)}>
        <div ref={top}>
          <RuleBook onReturn={() => setIsBookOpen(false)} />
        </div>
      </Frame>
    );
  }
  const Page = at(PAGES, page);
  return (
    <Frame title={t(common.howToPlay)}>
      <div ref={top} className="gGuide">
        <div className="gNav">
          {pageNames.map((name, k) => (
            <button
              key={k}
              data-act="lessonPage"
              data-n={k}
              aria-pressed={k === page}
              onClick={() => setPage(k)}
            >
              <i>{k + 1}</i>
              {t(name)}
            </button>
          ))}
        </div>
        <Page side={side} />
        <Footer
          page={page}
          isAtMenu={isAtMenu}
          onTurn={setPage}
          onOpenRules={() => setIsBookOpen(true)}
        />
      </div>
    </Frame>
  );
}
