import { useEffect, useLayoutEffect, useRef } from 'react';
import type { MouseEvent, ReactElement, SyntheticEvent } from 'react';

import { optionButton } from '#recipes';
import { SELLER } from '#engine/codes';
import { changeLanguage } from '@/game/address';
import { closeDialog, isAtMenu, isWatching, openDialog, viewerOf } from '@/game/app';
import type { AppState, Dialog } from '@/game/types';
import { ALL_BOARDS } from '@/game/watching';
import { LANGUAGES, useT } from '#i18n';
import { Icon } from '@/parts/Icon';
import { AiDialog } from './AiDialog';
import { ArchiveDialog, DevicesDialog, LoadingDialog, LostReplayDialog } from './ArchiveDialogs';
import { CardsDialog } from './CardsDialog';
import * as styles from './DialogHost.styles';
import { Frame } from './Frame';
import { GuideDialog } from './GuideDialog';
import {
  ChatDialog,
  CluesDialog,
  LeaveDialog,
  LimitsDialog,
  PlanHelpDialog,
  PuzzleDialog,
  StoryDialog,
} from './MatchDialogs';
import { MedalsDialog, ScoresDialog, ShareDialog } from './ScoreDialogs';
import { JoinDialog, SetupDialog } from './SetupDialog';
import { languageNames } from './DialogHost.config';

function LanguageDialog(): ReactElement {
  const { language: current } = useT();
  return (
    <Frame title="English · Svenska · Русский">
      {LANGUAGES.map((language, k) => (
        <button
          key={language}
          data-act="lang"
          data-n={k}
          className={optionButton()}
          onClick={() => changeLanguage(language)}
        >
          {languageNames[language]}
          {language === current && <Icon name="check" />}
        </button>
      ))}
    </Frame>
  );
}

function DialogContent({ dialog, state }: { dialog: Dialog; state: AppState }): ReactElement {
  const isPlaying = !isAtMenu(state) && !isWatching(state);
  switch (dialog.kind) {
    case 'setup':
      return <SetupDialog />;
    case 'join':
      return <JoinDialog isInvited={dialog.isInvited} />;
    case 'language':
      return <LanguageDialog />;
    case 'guide':
      return (
        <GuideDialog
          side={isPlaying ? viewerOf(state, state.game.s) : SELLER}
          isAtMenu={isAtMenu(state)}
        />
      );
    case 'puzzle':
      return <PuzzleDialog />;
    case 'cards':
      return <CardsDialog story={state.game.s.c} side={dialog.side} stack={dialog.stack} />;
    case 'limits':
      return <LimitsDialog state={state} />;
    case 'story':
      return <StoryDialog state={state} />;
    case 'clues':
      return <CluesDialog state={state} />;
    case 'chat':
      return <ChatDialog state={state} />;
    case 'leave':
      return <LeaveDialog state={state} />;
    case 'planHelp':
      return <PlanHelpDialog state={state} />;
    case 'archive':
      return <ArchiveDialog />;
    case 'devices':
      return <DevicesDialog />;
    case 'loading':
      return <LoadingDialog {...dialog} />;
    case 'lostReplay':
      return <LostReplayDialog onLeave={() => openDialog({ kind: 'scores', board: ALL_BOARDS })} />;
    case 'scores':
      return <ScoresDialog board={dialog.board} />;
    case 'medals':
      return <MedalsDialog />;
    case 'share':
      return <ShareDialog state={state} />;
    case 'ai':
      return <AiDialog state={state} isResuming={dialog.isResuming} />;
  }
}

/** Lists, stories, cards and the guide need more room than the other dialogs. */
function sizeOf(dialog: Dialog | null): string {
  switch (dialog?.kind) {
    case 'archive':
    case 'scores':
      return styles.listDialog;
    case 'guide':
      return styles.guideDialog;
    case 'limits':
    case 'story':
    case 'chat':
      return styles.storyDialog;
    case 'cards':
      return styles.cardsDialog;
    default:
      return '';
  }
}

/** A click on the dark area around the dialog also has the dialog as its target. */
function closeFromOutside({ target, currentTarget, clientX, clientY }: MouseEvent): void {
  if (target !== currentTarget) {
    return;
  }
  const { left, right, top, bottom } = currentTarget.getBoundingClientRect();
  if (clientX < left || clientX > right || clientY < top || clientY > bottom) {
    closeDialog();
  }
}

/** Escape closes a dialog without asking us. The event is late: another dialog can be open by now. */
function forgetClosed({ currentTarget }: SyntheticEvent<HTMLDialogElement>): void {
  if (!currentTarget.open) {
    closeDialog();
  }
}

/** The one dialog of the page. The browser keeps the focus inside while it is open. */
export function DialogHost({ state }: { state: AppState }): ReactElement {
  const { dialog } = state;
  const element = useRef<HTMLDialogElement>(null);
  const isOpen = dialog !== null;
  // Before the browser paints, so the dialog never appears a moment after the click.
  useLayoutEffect(() => {
    if (isOpen) {
      element.current?.showModal();
    } else {
      element.current?.close();
    }
  }, [isOpen]);
  const kind = dialog?.kind;
  useEffect(() => {
    element.current?.scrollTo(0, 0);
  }, [kind]);

  return (
    <dialog
      ref={element}
      aria-labelledby="modalHeading"
      className={sizeOf(dialog)}
      onClose={forgetClosed}
      onClick={closeFromOutside}
    >
      {dialog && <DialogContent dialog={dialog} state={state} />}
    </dialog>
  );
}
