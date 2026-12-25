// Starting a match and playing it.
import { ACCEPT, LISTEN, mission, moveDeal, practiceAt, rescueDeal, WALK_AWAY } from '../../engine';
import type { MatchState, Move, Reaction } from '../../engine';
import { Reply, SELLER } from '../../engine/codes';
import { disconnectAi } from './ai-session';
import {
  app,
  changeDraft,
  createGame,
  currentChoice,
  emptyDraft,
  isAtMenu,
  mustReadStory,
  roundsLikeNow,
  scrollToTop,
  shownRecord,
  tidyAddress,
  viewerOf,
} from './app';
import { DEFAULT_ROUNDS, Mode } from './modes';
import { nextStory, surpriseStory } from './progress';
import { sendMove } from './room';
import { lastStory } from './storage';
import { enterMatch } from './table';
import { withBothHands } from './types';
import type { AppState, Setup } from './types';

export function startMatch({
  mode,
  seat,
  story,
  limit,
}: Omit<Setup, 'isSurprise' | 'level'>): void {
  enterMatch(createGame({ mode, seat, showBrief: true, s: mission(story, limit) }));
}
/** Practice starts in the middle of a match, so there is no story to read first. */
function startPractice(match: MatchState, mode: Mode): void {
  enterMatch(createGame({ mode, seat: SELLER, s: match, practice: true }));
}
export const startPuzzle = (): void => startPractice(rescueDeal(), Mode.computer);
export function replayFrom(turn: number): void {
  const match = withBothHands(shownRecord(app.get()).s);
  startPractice(practiceAt(match, turn), Mode.sharedScreen);
}

const previousStory = ({ hasMatch, game }: AppState): number => (hasMatch ? game.s.c : lastStory());

/** Another quick game keeps the way of playing. From the menu, the player sells to the computer. */
export function quickGame(): void {
  const state = app.get();
  const { game, playback } = state;
  const isAgain = !isAtMenu(state) && game.mode !== Mode.online && !playback;
  startMatch({
    mode: isAgain ? game.mode : Mode.computer,
    seat: isAgain ? game.seat : SELLER,
    limit: isAgain ? roundsLikeNow(state) : DEFAULT_ROUNDS,
    story: nextStory(previousStory(state)),
  });
}

export function resumeMatch(): void {
  tidyAddress('#play');
  app.set({ isAtMenu: false });
  scrollToTop();
}
export function goHome(): void {
  tidyAddress();
  app.set({ isAtMenu: true, playback: null, isPlanning: false, dialog: null });
  scrollToTop();
}

export function openSetup(): void {
  const state = app.get();
  const isNew = isAtMenu(state);
  const { mode, seat } = state.game;
  const { level } = state.setup;
  app.set({
    setup: {
      mode: isNew ? Mode.computer : mode,
      seat: isNew ? SELLER : seat,
      limit: isNew ? DEFAULT_ROUNDS : roundsLikeNow(state),
      isSurprise: true,
      ...{ level, story: surpriseStory(level, previousStory(state)) },
    },
    dialog: { kind: 'setup' },
  });
}
export function changeSetup(change: Partial<Setup>): void {
  app.set({ setup: { ...app.get().setup, ...change } });
}
export function surpriseMe(level: number | null): void {
  const story = surpriseStory(level, previousStory(app.get()));
  changeSetup({ level, story, isSurprise: true });
}
export function startChosen(): void {
  const { setup } = app.get();
  if (setup.mode === Mode.watchAi) {
    app.set({ dialog: { kind: 'ai', isResuming: false } });
    return;
  }
  startMatch(setup);
}
export function watchComputers(): void {
  startMatch({ ...app.get().setup, mode: Mode.watchAi, seat: SELLER });
}

export function takeSeat(): void {
  const state = app.get();
  if (mustReadStory(state)) {
    app.set({ game: { ...state.game, showBrief: false } });
    scrollToTop();
  }
}
export function showHand(): void {
  app.set({ isHandHidden: false });
}

export const chooseReply = (reply: Reaction): void => changeDraft({ reply });
export const chooseStack = (stack: number): void => changeDraft({ stack, card: null });
export const chooseCard = (card: number): void => changeDraft({ card });

/** Every turn after the first answers the one before it. */
export const owesReply = ({ game, draft }: AppState): boolean =>
  game.s.log.length > 0 && draft.reply === Reply.none;

export function playMove(move: Move): void {
  const { game, isRoomBusy, playback, isPaused } = app.get();
  if (isRoomBusy || playback || game.s.over) {
    return;
  }
  if (game.mode === Mode.online) {
    void sendMove(move);
    return;
  }

  const match = moveDeal(withBothHands(game.s), move);
  app.set({
    game: { ...game, s: match },
    draft: emptyDraft(match),
    isHandHidden: game.mode === Mode.sharedScreen && !match.over,
    ...{ isPlanning: false, plan: null, isPaused, dialog: null },
  });
  if (match.over) {
    disconnectAi();
  }
  scrollToTop();
}

function playCard(id: number): void {
  const { rate, term, reply } = app.get().draft;
  playMove({ id, rx: reply, rate, term });
}
export function playChosenCard(): void {
  const state = app.get();
  const match = state.game.s;
  playCard(currentChoice(state.draft, match, viewerOf(state, match)).card);
}
export const listen = (): void => playCard(LISTEN);
export const sign = (): void => playCard(ACCEPT);
export const walkAway = (): void => playCard(WALK_AWAY);
