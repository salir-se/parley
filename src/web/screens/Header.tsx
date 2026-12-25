import type { MouseEvent, ReactElement } from 'react';

import { cx } from '#css';
import { buttonLook, layoutRow } from '#recipes';
import { SELLER } from '#engine/codes';
import { useT } from '#i18n';
import {
  currentChoice,
  isAtMenu,
  isWaitingForFriend,
  isWatching,
  mustReadStory,
  openDialog,
  viewerOf,
} from '@/game/app';
import { goHome, openSetup } from '@/game/match';
import { openPlanner, showBoard } from '@/game/planning';
import type { AppState } from '@/game/types';
import { ALL_BOARDS } from '@/game/watching';
import { Icon, Trophy } from '@/parts/Icon';
import { common } from '@/texts/common';
import { text } from './Header.config';
import * as styles from './Header.styles';

/** The person at the screen is choosing a move, so the board and the planner are both open. */
export function isChoosing(state: AppState): boolean {
  const match = state.game.s;
  return (
    !isWatching(state) &&
    !match.over &&
    match.turn === viewerOf(state, match) &&
    !state.isHandHidden &&
    !isWaitingForFriend(state.game)
  );
}
/** Opens the list of all cards at the stack the player is looking at. */
export function openAllCards(state: AppState): void {
  const match = state.game.s;
  // A replay has no player of its own, so it starts with the seller's cards, like the menu.
  const isPlaying = !isAtMenu(state) && !state.playback;
  const side = isPlaying ? viewerOf(state, match) : SELLER;
  const hasHand = isPlaying && match.secret[side] !== null;
  const stack = hasHand ? currentChoice(state.draft, match, side).stack : 0;
  openDialog({ kind: 'cards', side, stack });
}

function Tabs({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const canPlan = isChoosing(state);
  const isPlanning = canPlan && state.isPlanning;
  return (
    <>
      <button
        data-act="board"
        className={styles.tab}
        aria-pressed={!isPlanning}
        onClick={showBoard}
      >
        <Icon name="board" />
        {t(text.gameBoard)}
      </button>
      {canPlan ? (
        <button
          data-act="map"
          className={styles.tab}
          aria-pressed={isPlanning}
          onClick={openPlanner}
        >
          <Icon name="map" />
          {t(common.whatIf)}
        </button>
      ) : (
        <button data-act="academy" className={styles.tab} onClick={() => openAllCards(state)}>
          <Icon name="cards" />
          {t(common.allCards)}
        </button>
      )}
    </>
  );
}

interface ToolsProps {
  isOnMenu: boolean;
  hasTabs: boolean;
}
function Tools({ isOnMenu, hasTabs }: ToolsProps): ReactElement {
  const { t, language } = useT();
  const code = language.toUpperCase();
  // On the board the buttons are only icons, so they explain themselves on hover.
  const nameOf = (name: string): { 'aria-label': string; title?: string } =>
    isOnMenu ? { 'aria-label': name } : { 'aria-label': name, title: name };
  return (
    <div className={cx(layoutRow(), styles.tools({ hasTabs }))}>
      <button
        data-act="leader"
        className={cx(
          isOnMenu && buttonLook({ look: 'text' }),
          styles.scoresButton({ hasTabs, isOnMenu }),
        )}
        {...nameOf(t(common.leaderboard))}
        onClick={() => openDialog({ kind: 'scores', board: ALL_BOARDS })}
      >
        <Trophy />
        <span className={styles.scoresName({ isOnMenu })}>{t(common.leaderboard)}</span>
      </button>
      <button
        data-act="archive"
        className={styles.toolButton}
        {...nameOf(t(common.pastGames))}
        onClick={() => openDialog({ kind: 'archive' })}
      >
        <Icon name="history" />
        <span className={styles.toolName}>{t(common.pastGames)}</span>
      </button>
      {!isOnMenu && (
        <>
          <button
            data-act="setup"
            className={styles.toolButton}
            {...nameOf(t(common.newGame))}
            onClick={openSetup}
          >
            <Icon name="restart" />
          </button>
          <button
            data-act="help"
            className={styles.toolButton}
            aria-label={t(text.help)}
            onClick={() => openDialog({ kind: 'guide' })}
          >
            <Icon name="help" />
          </button>
        </>
      )}
      <button
        data-act="language"
        className={styles.languageButton}
        aria-label={`${code}: English · Svenska · Русский`}
        onClick={() => openDialog({ kind: 'language' })}
      >
        {code}
      </button>
    </div>
  );
}

function followHome(event: MouseEvent): void {
  // Let the browser open the start page in a new tab or window.
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
    return;
  }
  event.preventDefault();
  goHome();
}
function Brand({ hasTabs }: { hasTabs: boolean }): ReactElement {
  const { t } = useT();
  const name = t(text.mainMenu);
  return (
    <a
      className={styles.brand({ hasTabs })}
      href="./"
      data-act="home"
      title={name}
      aria-label={`Parley · ${name}`}
      onClick={followHome}
    >
      <svg
        viewBox="0 0 46 43"
        width="43"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        aria-hidden="true"
      >
        <g transform="rotate(-24 21 32)">
          <rect x="9" y="6" width="22" height="31" rx="3" />
        </g>
        <rect x="13" y="4" width="22" height="32" rx="3" fill="#0b1c21" />
        <g transform="rotate(19 23 32)">
          <rect x="16" y="5" width="22" height="32" rx="3" fill="#0b1c21" />
          <path
            d="M27 10 Q28 20 35 21Q28 22 27 32Q26 22 19 21Q26 20 27 10"
            fill="currentColor"
            stroke="none"
          />
        </g>
      </svg>
      Parley
    </a>
  );
}

export function Header({ state }: { state: AppState }): ReactElement {
  const isOnMenu = isAtMenu(state);
  const hasTabs = !isOnMenu && !mustReadStory(state);
  return (
    <header className={styles.header}>
      <div className={cx('wrap', layoutRow(), styles.bar({ hasTabs }))}>
        <Brand hasTabs={hasTabs} />
        <nav className={styles.tabs}>{hasTabs && <Tabs state={state} />}</nav>
        <Tools isOnMenu={isOnMenu} hasTabs={hasTabs} />
      </div>
    </header>
  );
}
