// The one place that owns what is on screen. Commands change it, and components only read it.
import { cap, limits, mission, ownSecret, randomCase, which } from '../../engine';
import type { MatchView, Side } from '../../engine';
import { DISCOUNT_CARD, Kind, Reply, SELLER } from '../../engine/codes';
import { DEFAULT_ROUNDS, hasOwnSeat, Mode } from './modes';
import { lastStory, readSession } from './storage';
import { createStore } from './store';
import type { AiSession, AppState, Dialog, Draft, Game, PublicRecording, Recording } from './types';

export const emptyDraft = ({ rate, term }: MatchView): Draft => ({
  stack: Kind.ask,
  card: null,
  reply: Reply.none,
  // Nobody wants to open with the full price, so the picker starts one step below.
  rate: rate === 100 ? 95 : rate,
  term,
});

export const noAi: AiSession = {
  grant: '',
  isThinking: false,
  error: null,
  neededHelp: false,
  notice: null,
};

export const createGame = (game: Pick<Game, 'mode' | 'seat' | 's'> & Partial<Game>): Game => ({
  id: crypto.randomUUID(),
  date: Date.now(),
  ...game,
});

/** Invitations look like #join=CODE. */
export const invitedTo = (): string => /^#join=([A-Z2-9]{10})$/.exec(location.hash)?.[1] ?? '';

const FIRST_ROUNDS = 10;
export function initialState(): AppState {
  const saved = readSession();
  const game =
    saved ??
    createGame({
      mode: Mode.sharedScreen,
      seat: SELLER,
      s: mission(randomCase(lastStory()), FIRST_ROUNDS),
    });
  return {
    isAtMenu: !(saved && location.hash === '#play'),
    hasMatch: saved !== null,
    game,
    draft: emptyDraft(game.s),
    isHandHidden: game.mode === Mode.sharedScreen && game.s.log.length > 0,
    isPlanning: false,
    plan: null,
    playback: null,
    isPaused: false,
    speed: 1,
    isRoomBusy: false,
    roomError: null,
    invitation: invitedTo(),
    ai: noAi,
    saveFailed: false,
    setup: {
      ...{ mode: game.mode, seat: game.seat, limit: cap(game.s), story: game.s.c },
      isSurprise: true,
      level: null,
    },
    dialog: null,
  };
}

export const app = createStore<AppState>(initialState());

// What follows from the state.

/** The match being watched, or else the one being played. */
export const shownRecord = ({ playback, game }: AppState): Recording | PublicRecording =>
  playback?.record ?? game;
export const isAtMenu = (state: AppState): boolean => state.isAtMenu && !state.playback;
export const isWatching = ({ playback, game }: AppState): boolean =>
  playback !== null || game.mode === Mode.watchAi;
/** Whose side the person at the screen is on. */
export const viewerOf = ({ game }: AppState, match: MatchView): Side =>
  hasOwnSeat(game.mode) ? game.seat : match.turn;
export const isWaitingForFriend = ({ mode, joined }: Game): boolean =>
  mode === Mode.online && !joined;
export const mustReadStory = (state: AppState): boolean =>
  Boolean(state.game.showBrief) && !state.playback && !isWaitingForFriend(state.game);
export const roundsLikeNow = ({ game }: AppState): number =>
  limits.includes(cap(game.s)) ? cap(game.s) : DEFAULT_ROUNDS;

/** The seller's discount card is never the first suggestion. */
function suggestedCard(hand: readonly number[], side: Side): number | undefined {
  const middle = Math.floor(hand.length / 2);
  return hand[middle] === DISCOUNT_CARD && side === SELLER
    ? (hand[middle - 1] ?? hand[middle + 1])
    : hand[middle];
}
export interface Choice {
  stack: number;
  hand: number[];
  card: number;
}
/** The open stack and card. An earlier choice can be gone: the card was played, or luck ran out. */
export function currentChoice({ stack, card }: Draft, match: MatchView, side: Side): Choice {
  const { hand: stacks, bonus } = ownSecret(match, side);
  const open = stack === Kind.luck && bonus.length === 0 ? Kind.ask : stack;
  const hand = (open === Kind.luck ? bonus : stacks[open]) ?? [];
  const isInHand = card !== null && hand.includes(card);
  return { stack: open, hand, card: (isInHand ? card : suggestedCard(hand, side)) ?? 0 };
}
export const isPriceCard = (card: number): boolean => which(card) === Kind.price;

// Small changes that several commands need.

export function openDialog(dialog: Dialog): void {
  app.set({ dialog });
}
export function closeDialog(): void {
  if (location.hash === '#guide') {
    history.replaceState(null, '', location.pathname);
  }
  app.set({ dialog: null });
}
export function changeDraft(change: Partial<Draft>): void {
  app.set({ draft: { ...app.get().draft, ...change } });
}
export function changeAi(change: Partial<AiSession>): void {
  app.set({ ai: { ...app.get().ai, ...change } });
}
export const scrollToTop = (): void => window.scrollTo(0, 0);
/** Shows the address without the part that opened something. */
export const tidyAddress = (hash = ''): void =>
  history.replaceState(null, '', location.pathname + hash);
