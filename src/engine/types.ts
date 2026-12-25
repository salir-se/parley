/** 0 is the seller (Alex), 1 is the buyer (Maya). */
export type Side = 0 | 1;
export type Pair<T> = [T, T];
export type Random = () => number;

/** Payment: 0 pays for the whole year now, 1 starts small and grows. */
export type Term = 0 | 1;
/** -1 is the opening move, 0 pushes back, 1 is "I hear you", 2 plays it safe. */
export type Reaction = -1 | 0 | 1 | 2;
/** Easy, medium, hard. */
export type Level = 0 | 1 | 2;

/**
 * price, target concession, preferred package, then for newer stories: account, product,
 * measure, baseline, pilot result, annual benefit, fallback. Texts hold EN|SV|RU.
 */
export type Deal =
  | readonly [number, number, number]
  | readonly [number, number, number, string, string, string, string, string, number, string];

/** What can differ between stories. Lists are the possible secret limits. */
export interface StoryRules {
  risk: Pair<number>;
  trust: Pair<number>;
  money: Pair<number[]>;
  riskMax: Pair<number[]>;
  trustMin: Pair<number[]>;
  /** Surprises that can happen. Repeats make one more likely. */
  events: number[];
  /** The last round in which the bonus can end. */
  latest: number;
}

/** One player's cards, limits and knowledge. */
export interface Secret {
  hand: number[][];
  draw: number[][];
  bonus: number[];
  earned: number[];
  stars?: number[];
  /** Which of the other side's secrets are known: 0 price, 1 wish, 2 risk, 3 bonus round. */
  intel: number[];
  /** Cards seen in the other side's hand. */
  reveals: number[];
  money: number;
  risk: number;
  trust: number;
  priority: number;
  by: number;
  /** Values of the known secrets, filled in for a player's own view. */
  facts?: (number | null | undefined)[];
  /** The card drawn last. */
  fresh?: number | null;
}

/** The public numbers of a match at one moment. */
export interface Outcome {
  trust: Pair<number>;
  risk: Pair<number>;
  rate: number;
  term: number;
  crisis: Pair<boolean>;
  count: Pair<number>;
  /** Which kinds of card have been played: ask, benefit, proof, price, sign. */
  seen: boolean[];
  over: '' | 'signed' | 'walk' | 'trust' | 'risk' | 'time';
}

export interface LogEntry {
  i: Side;
  id: number;
  kind: number;
  rx: Reaction;
  event: number;
  before: Outcome;
  after: Outcome;
  late?: number[];
  combo?: boolean;
  pressure?: boolean;
  /** 1 when a luck card turned out well, 0 when it did not. */
  luck?: 0 | 1;
}

export interface DelayedTrick {
  at: number;
  i: Side;
  id: number;
}

export interface Surprise {
  when: number;
  type: number;
}

interface MatchBase extends Outcome {
  edition: 3;
  /** Recordings made before stories had their own rules have no mark. */
  story?: 1;
  /** Recordings made before every card was different have no mark. */
  cards?: 1 | undefined;
  c: number;
  limit: number;
  turn: Side;
  log: LogEntry[];
  signed: boolean;
  event: number;
  failed?: Side;
  later?: DelayedTrick[];
  canAccept?: boolean;
  challenge?: boolean | undefined;
  matchid?: (string | null)[];
}

/** Everything about a match. Never send this to a player while the match is live. */
export interface MatchState extends MatchBase {
  secret: Pair<Secret>;
  openingHands: Pair<Secret> | null;
  rollTape: number[][] | null;
  surprise: Surprise | null;
}

/** A match as one player may see it: the other side's secret is null. */
export interface MatchView extends MatchBase {
  secret: Pair<Secret | null>;
  openingHands: Pair<Secret> | null;
  rollTape: number[][] | null;
  surprise: Surprise | null;
}

export interface Move {
  id: number;
  rx: Reaction;
  rate?: number;
  term?: number;
}

/** A move with a price attached, as the planner needs it. */
export interface PricedMove extends Move {
  rate: number;
  term: number;
}

export interface CardEffect {
  trust?: number;
  mine?: number;
  other?: number;
}

export interface LuckEnd extends CardEffect {
  clues?: number;
  give?: boolean;
  proof?: boolean;
}

export type Moment =
  | 'open'
  | 'need'
  | 'value'
  | 'test'
  | 'price'
  | 'asked'
  | 'valued'
  | 'proven'
  | 'unproven'
  | 'noprice'
  | 'firstprice'
  | 'both'
  | 'worried'
  | 'nervous'
  | 'calm'
  | 'early'
  | 'late'
  | 'ready'
  | 'high';

export interface CardRule {
  always?: CardEffect;
  when?: Moment;
  hit?: CardEffect;
  miss?: CardEffect;
  luck?: readonly [chance: number, good: LuckEnd, bad: LuckEnd];
  later?: CardEffect;
  clue?: number;
  peek?: boolean;
  give?: boolean;
  weak?: boolean;
  trap?: boolean;
}

export interface Score {
  share: Pair<number>;
  gain: Pair<number>;
  total: number;
  points: number;
}

/** One card in the What if? tree, with the likely answers below it. */
export interface PlanNode {
  k: number;
  id: number;
  lights: number[];
  kids: PlanNode[];
  /** Average points when the talk is played on to the end. */
  v: number;
  share?: number;
}

/** A turn of the Classic game. Seller fields come first, the buyer's answer completes it. */
export interface ClassicPending {
  m: number;
  d: number;
  pack: number;
  sv: number;
  sd?: number;
  pitch?: number;
  answer?: number;
  bonus?: number;
}

export interface ClassicTurn extends ClassicPending {
  b: number;
  bv: number;
  bd: number;
  /** 0 signed, 1 progress, 2 stalled, 3 lost. */
  o: number;
  hints: number[];
  forced?: boolean;
}

export interface ClassicState {
  c: number;
  limit: number;
  meeting: number;
  variant: number;
  log: ClassicTurn[];
  pending: ClassicPending | null;
  opening?: Pair<number[]>;
}

export interface PlannedStep {
  m: number;
  b: number;
  d: number;
  pack: number;
}
