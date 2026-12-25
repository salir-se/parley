import { at } from './at';
import type { ClassicPending, ClassicState, Pair, Random, Side } from './types';
import { cap, deals, hurdle, pkg } from './scenarios';

// Canonical rules. Both the Worker and the browser run the same engine.
export const prices = deals.map((x) => x[0]);
export const goals = deals.map((x) => x[1]);
export const initial = (c = 0, limit = 5): ClassicState => ({
  c,
  limit,
  meeting: 3 + Math.floor(Math.random() * Math.min(limit - 3, 4)),
  variant: Math.floor(Math.random() * 2),
  log: [],
  pending: null,
});
export const discount = (state: ClassicState): number => state.log.at(-1)?.d ?? 0;
export const price = (state: ClassicState, d = discount(state)): number =>
  (at(prices, state.c) * (100 - d)) / 100;
/** 0 is still talking, 1 signed, 2 lost, 3 out of rounds. */
export function end(state: ClassicState): number {
  const outcome = state.log.at(-1)?.o;
  if (outcome === 0) {
    return 1;
  }
  if (outcome === 3) {
    return 2;
  }
  return state.log.length >= cap(state) ? 3 : 0;
}
export const nextCut = (state: ClassicState): number => Math.min(15, discount(state) + 5);
export interface Progress {
  known: boolean;
  proof: boolean;
  value: boolean;
  wins: number;
}

export const flags = (state: ClassicState): Progress => ({
  known: state.log.some((e) => e.b === 0),
  proof: state.log.some((e) => e.m === 2),
  value: state.log.some((e) => e.m === 1),
  wins: state.log.filter((e) => e.o === 1).length,
});
// Matrix entries add points to progress (or to signature when the buyer commits).
// Rows = seller tactics, columns = buyer responses.
export const grid = [
  [30, 2, 6, -6, -10],
  [9, 27, 0, 4, 8],
  [12, 10, 32, 1, 16],
  [1, 6, -9, 30, 18],
  [-8, -10, -15, 2, 32],
];
export const clamp = (value: number, low: number, high: number): number =>
  Math.max(low, Math.min(value, high));
interface Tone {
  seller: number;
  buyer: number;
  friction: number;
  total: number;
}

export interface Pairing {
  tone: Tone;
  fit: number;
  /** The buyer can't sign yet. */
  locked: boolean;
  /** Chances in percent: signed, progress, stalled, lost. */
  p: number[];
  boost: number;
  context: number;
  pressure: boolean;
  repeat: number;
  d: number;
}

/** What happens when seller tactic `m` meets buyer answer `b`. */
export function pairing(
  state: ClassicState,
  m: number,
  b: number,
  d: number,
  pack = pkg(state),
  sv = state.pending?.sv ?? face(state, 0, m),
  bv = face(state, 1, b),
): Pairing {
  const tone = exchange(state, m, b, sv, bv);
  const { known, proof, value, wins } = flags(state);
  const prior = state.log.at(-1);
  const repeat = Number(prior?.m === m) + Number(prior?.b === b);
  const effective = m === 3 ? d : discount(state);
  const boost = at(at(grid, m), b);
  const aligned = known && (proof || value);
  const pressure = m === 4 && !aligned;
  const fit = effective > 0 && pack === at(deals, state.c)[2] ? 7 : 0;
  const moment = judgment(state);
  const blocked = state.log.length + 1 < state.meeting;
  const context =
    tone.total +
    moment +
    fit +
    (known ? 7 : 0) +
    (proof ? 10 : 0) +
    (value ? 6 : 0) +
    Math.min(wins * 4, 24) +
    (state.c > 0 && m === 2 ? 6 : 0) +
    (prior?.b === 2 && m === 2 ? 9 : 0) +
    (prior?.b === 3 && m === 3 ? 9 : 0) +
    (m === 3 ? effective - discount(state) : 0) -
    8 * repeat -
    (pressure ? 15 : 0);
  const risk = blocked
    ? 0
    : clamp(
        Math.round(-tone.total / 3) +
          (moment < 0 ? 8 : 0) +
          Math.round((6 * 5) / cap(state)) +
          1 +
          Math.floor((15 * state.log.length) / cap(state)) +
          repeat * 5 +
          (pressure ? 15 : 0) +
          (b === 3 ? 4 : 0) -
          (m === 2 ? 3 : 0) -
          (boost >= 20 ? 4 : 0) -
          Math.min(wins * 3, 12),
        cap(state) > 10 ? 1 : 2,
        42,
      );
  const sign =
    b === 4 && !blocked && wins >= hurdle(state)
      ? clamp(18 + boost + context + effective, 3, 96 - risk)
      : 0;
  const progress =
    b === 4 && !blocked && wins >= hurdle(state)
      ? Math.floor((100 - risk - sign) * 0.6)
      : clamp(35 + (b === 4 ? -12 : boost) + context, 5, 96 - risk);
  return {
    tone,
    fit,
    locked: b === 4 && (blocked || wins < hurdle(state)),
    p: [sign, progress, 100 - sign - progress - risk, risk],
    boost,
    context,
    pressure,
    repeat,
    d: effective,
  };
}
// Buyer policy weights information, proof, savings and willingness to sign.
export function policy(
  state: ClassicState,
  m: number,
  d: number,
  sv = state.pending?.sv ?? face(state, 0, m),
): number[] {
  const { known, proof, value, wins } = flags(state);
  const last = state.log.at(-1);
  const cut = m === 3 ? d : discount(state);
  const ready = (proof || m === 2) && (known || value || wins > 0);
  const askWeight = m === 0 ? 64 : 20;
  const valueWeight = m === 1 ? 44 : 15;
  const proofWeight = state.c === 0 ? 20 : 34;
  const w: [number, number, number, number, number] = [
    known ? 2 : askWeight,
    value ? 4 : valueWeight,
    proof ? 3 : proofWeight,
    cut >= at(goals, state.c) ? 4 : 25,
    ready ? 30 + 12 * state.log.length + cut + (m === 4 ? 50 : 0) : 5,
  ];
  if (state.log.length === cap(state) - 1) {
    w[4] += 100;
  }
  if (m === 3 && cut >= at(goals, state.c)) {
    w[4] += 22;
  }
  const signal = delivery(state, 0, m, sv);
  if (signal < 0) {
    w[3] -= signal * 2;
    w[0] *= 0.55;
    w[4] *= 0.65;
  }
  if (signal > 0) {
    w[m === 0 ? 0 : 4] += signal;
    w[3] *= 0.8;
  }
  if (wins < hurdle(state) || state.log.length + 1 < state.meeting) {
    w[4] = 0;
  }
  if (last && last.b !== 4) {
    // The buyer rarely gives the same answer twice.
    return percent(w.map((weight, b) => (b === last.b ? weight * 0.45 : weight)));
  }
  return percent(w);
}
function percent(values: number[]): number[] {
  const total = values.reduce((a, b) => a + b, 0);
  const raw = values.map((n) => (n * 100) / total);
  const whole = raw.map(Math.floor);
  const left = 100 - whole.reduce((a, b) => a + b);

  // Whole numbers must still add up to 100, so the largest remainders get one more.
  const roundedUp = raw
    .map((exact, index) => ({ index, rest: exact - at(whole, index) }))
    .sort((a, b) => b.rest - a.rest)
    .slice(0, left)
    .map(({ index }) => index);
  return whole.map((value, index) => (roundedUp.includes(index) ? value + 1 : value));
}
export function forecast(
  state: ClassicState,
  m: number,
  d: number,
  pack = pkg(state),
  sv = state.pending?.sv ?? face(state, 0, m),
): number[] {
  const weights = policy(state, m, d, sv);
  return percent(
    [0, 1, 2, 3].map((i) =>
      weights.reduce(
        (sum, w, b) => sum + w * at(pairing(state, m, b, d, pack, sv, face(state, 1, b)).p, i),
        0,
      ),
    ),
  );
}
export const roll = (): number => Math.floor(Math.random() * 100);
export function sample(chances: number[], value: number): number {
  let total = 0;
  return chances.findIndex((x) => (total += x) > value);
}
export function sellerAI(state: ClassicState): Pick<ClassicPending, 'm' | 'd' | 'pack'> {
  const { known, proof, value } = flags(state);
  const last = state.log.at(-1);
  const d = discount(state) || at(goals, state.c);
  const pack = at(deals, state.c)[2];
  const scores = [0, 1, 2, 3, 4].map((m) => {
    const chances = forecast(state, m, d, m === 3 ? pack : pkg(state));
    const sign = at(chances, 0);
    const advance = at(chances, 1);
    const loss = at(chances, 3);
    const proofPlan = known || last?.b === 2 ? 42 : 16;
    const plan = at(
      [
        known ? 0 : 38,
        value ? 0 : 8,
        proof ? 0 : proofPlan,
        last?.b === 3 && discount(state) === 0 ? 38 : 0,
        known && proof ? 30 : 0,
      ],
      m,
    );
    return (
      sign * (state.log.length === cap(state) - 1 ? 4 : 1) +
      (state.log.length === cap(state) - 1 ? 0 : advance * 0.45 + plan) -
      loss -
      (m === 3 ? d : 0) -
      (m === last?.m ? 15 : 0)
    );
  });
  const m = scores.indexOf(Math.max(...scores));
  return { m, d, pack: m === 3 ? pack : pkg(state) };
}
export function meetingNow(state: ClassicState): boolean {
  return state.log.length + 1 === state.meeting && !state.pending;
}
function judgment(state: ClassicState): number {
  return state.pending?.bonus ?? state.log.find((e) => e.bonus)?.bonus ?? 0;
}
export function clues(state: ClassicState): number[] {
  return state.log.flatMap((e) => e.hints);
}
export function infer(state: ClassicState): number {
  const notes = clues(state);
  const sponsor = notes.find((x) => x < 2);
  const need = notes.find((x) => x > 1);
  return 2 * (sponsor ?? roll() % 2) + ((need ?? roll() % 2) % 2);
}
/** The meeting has a right person and a right need. Half right still costs a little. */
function pitchBonus(answer: number, pitch: number): number {
  if (answer === pitch) {
    return 20;
  }
  const halfRight = answer % 2 === pitch % 2 || Math.floor(answer / 2) === Math.floor(pitch / 2);
  return halfRight ? -6 : -18;
}

export function play(
  state: ClassicState,
  i: number,
  d: number,
  value: number = roll(),
  force: number | null = null,
  pack = pkg(state),
  pitch: number | null = null,
): ClassicState {
  const side: Side = state.pending ? 1 : 0;
  if (!dealt(state, side).includes(i)) {
    throw new Error('card');
  }
  const v = cardForm(state, side, i);
  i = category(side, i);
  if (end(state) || !Number.isInteger(i) || i < 0 || i > 4) {
    throw new Error('move');
  }
  if (!state.pending) {
    if (
      i === 3 &&
      (!Number.isInteger(pack) ||
        pack < 0 ||
        pack > 9 ||
        ![5, 10, 15].includes(d) ||
        d < discount(state))
    ) {
      throw new Error('terms');
    }
    let choice: Pick<ClassicPending, 'pitch' | 'answer' | 'bonus'> = {};
    if (meetingNow(state)) {
      if (pitch === null || !Number.isInteger(pitch) || pitch < 0 || pitch > 3) {
        throw new Error('pitch');
      }
      const answer = infer(state);
      const bonus = pitchBonus(answer, pitch);
      choice = { pitch, answer, bonus };
    }
    return {
      ...state,
      pending: {
        ...choice,
        sv: v,
        sd: v >= 5 ? face(state, 0, i) : refill(state, 0, i),
        m: i,
        pack: i === 3 ? pack : pkg(state),
        d: i === 3 ? d : discount(state),
      },
    };
  }
  const { m, d: cut } = state.pending;
  const { p } = pairing(state, m, i, cut, pkg(state), state.pending.sv, v);
  const o = force ?? sample(p, value);
  if (!at(p, o)) {
    throw new Error('outcome');
  }
  const hints: number[] = [];
  if (state.log.length + 1 < state.meeting) {
    const found = clues(state);
    if (
      !found.some((n) => n < 2) &&
      (m === 0 || i === 0 || state.log.length + 2 === state.meeting)
    ) {
      hints.push(roll() % 2);
    }
    if (
      !found.some((n) => n >= 2) &&
      (m === 1 || m === 2 || i === 1 || i === 2 || (state.log.length > 0 && i === 0))
    ) {
      hints.push(2 + (roll() % 2));
    }
  }
  return {
    ...state,
    pending: null,
    log: state.log.concat({
      ...state.pending,
      bv: v,
      bd: v >= 5 ? face(state, 1, i) : refill(state, 1, i),
      b: i,
      o,
      hints,
      forced: force !== null,
    }),
  };
}
export function rewind(state: ClassicState, k: number): ClassicState {
  return { ...state, pending: null, log: state.log.slice(0, k) };
}
export function randomCase(exclude?: number): number {
  const available = deals.map((_, i) => i).filter((i) => i !== exclude);
  return at(available, Math.floor(Math.random() * available.length));
}

// Wording is distinct from intent. Index zero keeps the original scenario dialogue.
function formsFor(side: Side, card: number): number[] {
  return !side && card === 0 ? [0, 1, 2, 3, 4] : [0, 1, 2];
}
/** How well one way of wording a card fits the moment. Form 0 is neutral. */
function delivery(
  state: ClassicState,
  side: Side,
  j: number,
  form: number,
  m = state.pending?.m,
): number {
  if (form === 0) {
    return 0;
  }

  const progress = flags(state);
  const meetingReached = state.log.length + 1 >= state.meeting;
  if (form === 5) {
    const buyerValue = m === 2 ? 18 : 10;
    return side === 0 ? 16 : buyerValue;
  }
  if (form === 6) {
    const sellerValue = meetingReached && progress.proof ? 21 : 6;
    const buyerValue = m === 3 ? 19 : 11;
    return side === 0 ? sellerValue : buyerValue;
  }

  const last = state.log.at(-1);
  const lastCard = side === 0 ? last?.m : last?.b;
  const lastForm = side === 0 ? last?.sv : last?.bv;
  if (lastCard === j && lastForm === form) {
    return -10;
  }

  const ready = meetingReached && progress.wins >= hurdle(state);
  return side === 0
    ? sellerDelivery(state, progress, ready, j, form)
    : buyerDelivery(progress, ready, j, form, m);
}

const oneOrOther = (first: boolean, yes: number, no: number): number => (first ? yes : no);

function sellerDelivery(
  state: ClassicState,
  { known, proof, value, wins }: Progress,
  ready: boolean,
  j: number,
  form: number,
): number {
  const answer = state.log.at(-1)?.b;
  const trust = known || wins > 0;
  const isFirstForm = form === 1;

  switch (j) {
    case 0: {
      const afterPrice = answer === 3;
      const forms = [
        0,
        oneOrOther(!known && !afterPrice, 9, -6),
        afterPrice ? 14 : oneOrOther(trust, 4, -13),
        oneOrOther(clues(state).length > 0 || known, 11, -8),
        oneOrOther(answer === 1, 6, -14),
      ];
      return at(forms, form);
    }
    case 1:
      return isFirstForm ? oneOrOther(trust, 12, -5) : oneOrOther(proof, 10, -12);
    case 2:
      return isFirstForm ? oneOrOther(answer === 2 || trust, 13, -4) : oneOrOther(value, 9, -8);
    case 3:
      return isFirstForm
        ? oneOrOther(answer === 3 || (trust && proof), 11, -9)
        : oneOrOther(ready && proof, 8, -15);
    default:
      return isFirstForm ? oneOrOther(ready && proof, -4, 10) : oneOrOther(ready && proof, 13, -16);
  }
}

function buyerDelivery(
  progress: Progress,
  ready: boolean,
  j: number,
  form: number,
  m: number | undefined,
): number {
  const { value } = progress;
  const trust = progress.known || progress.wins > 0;
  const proof = progress.proof || m === 2;
  const isFirstForm = form === 1;

  switch (j) {
    case 0:
      return isFirstForm ? oneOrOther(m === 0, 13, -4) : oneOrOther(proof, 7, -9);
    case 1:
      return isFirstForm ? oneOrOther(m === 1 || value, 12, -4) : oneOrOther(proof, 7, -10);
    case 2:
      return isFirstForm ? oneOrOther(proof, 10, 4) : oneOrOther(m === 4 && !proof, 8, -11);
    case 3:
      return isFirstForm
        ? oneOrOther(m === 3 || trust, 12, -5)
        : oneOrOther(m === 3 && proof, 7, -15);
    default:
      return isFirstForm ? oneOrOther(proof, 11, -8) : oneOrOther(ready && value && proof, 12, -16);
  }
}

function exchange(state: ClassicState, m: number, b: number, sv: number, bv: number): Tone {
  const seller = delivery(state, 0, m, sv);
  const buyer = delivery(state, 1, b, bv, m);
  const agreement = sv === 1 && bv === 1 && m === b ? 6 : 0;
  const friction = sv === 2 && bv === 2 ? -12 : agreement;
  return { seller, buyer, friction, total: seller + buyer + friction };
}

// Reconstruct hands from the opening deal and draw log, including on rewind.
// No future cards are stored in the room. Sample from those still in the stack.
const openingForms = (side: Side): number[] =>
  [0, 1, 2, 3, 4].map((card) => Math.floor(Math.random() * formsFor(side, card).length));

export function dealHands(state: ClassicState): ClassicState {
  return {
    ...state,
    opening: [openingForms(0), openingForms(1)],
  };
}
export function face(state: ClassicState, side: Side, j: number): number {
  const event = state.log.findLast((e) => (side ? e.b : e.m) === j);
  return (side ? event?.bd : event?.sd) ?? state.opening?.[side][j] ?? 0;
}
function remaining(state: ClassicState, side: Side, j: number): number[] {
  const pile = formsFor(side, j);
  const used = state.log.filter((e) => (side ? e.b : e.m) === j && (side ? e.bv : e.sv) < 5);
  const spent = used
    .slice(used.length - (used.length % pile.length))
    .map((e) => (side ? e.bv : e.sv));
  return pile.filter((v) => !spent.includes(v));
}
export function refill(
  state: ClassicState,
  side: Side,
  j: number,
  rng: Random = Math.random,
): number {
  if (!state.opening) {
    return 0;
  }
  const current = face(state, side, j);
  const pile = remaining(state, side, j).filter((v) => v !== current);
  const choices = pile.length ? pile : formsFor(side, j).filter((v) => v !== current);
  return at(choices, Math.floor(rng() * choices.length));
}

/** The two earned cards of each side play as one of the five normal ones. */
const EARNED_CARDS: Pair<number[]> = [
  [0, 4],
  [1, 3],
];

export const category = (side: Side, id: number): number =>
  id < 5 ? id : at(EARNED_CARDS[side], id - 5);

function earned(state: ClassicState, side: Side): number[] {
  const seen = clues(state);
  const events: (ClassicPending & { bv?: number })[] = state.pending
    ? [...state.log, state.pending]
    : state.log;
  const unlocked = side
    ? [events.some((e) => e.m === 2), events.some((e) => e.m === 3)]
    : [seen.some((x) => x < 2), seen.some((x) => x >= 2)];
  return [5, 6].filter(
    (id) => at(unlocked, id - 5) && !events.some((e) => (side ? e.bv : e.sv) === id),
  );
}
export function cardForm(state: ClassicState, side: Side, id: number): number {
  return id >= 5 ? id : face(state, side, id);
}
export function dealt(state: ClassicState, side: Side): number[] {
  return [0, 1, 2, 3, 4, ...earned(state, side)];
}
