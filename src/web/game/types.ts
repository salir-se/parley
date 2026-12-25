import type { MatchState, MatchView, Reaction, Side } from '../../engine';
import type { Text } from '../../i18n';
import type { Mode } from './modes';
import type { Plan } from './plan';

/** What is kept of a match. The short names are a stored format. */
export interface Recording {
  id: string;
  date: number;
  mode: Mode;
  seat: Side;
  s: MatchView;
  practice?: boolean | undefined;
  /** The language model that plays both sides. */
  model?: string | undefined;
  /** The server has checked the result itself. */
  verified?: boolean;
}

/** The match on this screen. */
export interface Game extends Recording {
  /** The story is still to be read. */
  showBrief?: boolean;
  /** The online room: whether both are there, its code, this player's key and its version. */
  joined?: boolean;
  code?: string;
  key?: string;
  rev?: number;
}

/** A replay somebody shared. It holds no secrets. */
export interface PublicRecording {
  publicView: true;
  mode: Mode;
  s: MatchView;
  points: number;
  /** The seller's share in percent. */
  split: number;
  badges: number;
  alias?: string;
  /** The guided example instead of a player's match. */
  sample?: boolean;
}

export interface Playback {
  record: Recording | PublicRecording;
  /** The turn on screen. After the last turn comes the result. */
  pos: number;
  fromArchive: boolean;
}

/** The turn being prepared. */
export interface Draft {
  stack: number;
  /** null until the player picks one: the screen then suggests a card. */
  card: number | null;
  reply: Reaction;
  rate: number;
  term: number;
}

/** What is chosen under "New game". */
export interface Setup {
  mode: Mode;
  seat: Side;
  limit: number;
  story: number;
  isSurprise: boolean;
  /** null is any level. */
  level: number | null;
}

export type Dialog =
  | { kind: 'setup' | 'language' | 'guide' | 'puzzle' }
  | { kind: 'join'; isInvited: boolean }
  | { kind: 'cards'; side: Side; stack: number }
  | { kind: 'limits' | 'story' | 'clues' | 'chat' | 'leave' | 'planHelp' }
  | { kind: 'archive' | 'devices' }
  | { kind: 'scores'; board: number }
  | { kind: 'medals' | 'share' }
  | { kind: 'loading'; title: Text; error: Text | null }
  | { kind: 'lostReplay' }
  | { kind: 'ai'; isResuming: boolean };

export interface AiSession {
  /** The locked key for this match. Empty when not connected. */
  grant: string;
  isThinking: boolean;
  error: Text | null;
  /** The computer chose the last move, because the model could not. */
  neededHelp: boolean;
  /** Shown in the dialog while connecting. */
  notice: Text | null;
}

export interface AppState {
  isAtMenu: boolean;
  /** Before the first match, `game` holds one that nobody has started. */
  hasMatch: boolean;
  game: Game;
  draft: Draft;
  /** On a shared screen the next hand stays hidden until the screen has changed hands. */
  isHandHidden: boolean;
  isPlanning: boolean;
  plan: Plan | null;
  playback: Playback | null;
  isPaused: boolean;
  speed: number;
  isRoomBusy: boolean;
  roomError: Text | null;
  /** The code from an invitation link. */
  invitation: string;
  ai: AiSession;
  saveFailed: boolean;
  setup: Setup;
  dialog: Dialog | null;
}

export const isPublic = (record: Recording | PublicRecording): record is PublicRecording =>
  'publicView' in record;

/** Only a match on this device has both hands. Online, the server keeps the other one. */
export function withBothHands(match: MatchView): MatchState {
  const [seller, buyer] = match.secret;
  if (!seller || !buyer) {
    throw new Error('The other hand is on the server');
  }
  return { ...match, secret: [seller, buyer] };
}
