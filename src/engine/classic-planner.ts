import { at } from './at';
import type { ClassicState, PlannedStep } from './types';
import {
  cardForm,
  category,
  clues,
  discount,
  end,
  face,
  meetingNow,
  pairing,
  policy,
  price,
  refill,
  sample,
} from './classic';
import { cap, pkg } from './scenarios';

/** How well the seller reads the meeting: from the clues, or a fixed result. */
export type MeetingPlan = 'evidence' | 'full' | 'partial' | 'miss';

export interface PlanRow {
  closed: number;
  lost: number;
  expired: number;
  open: number;
  value: number;
  progress: number;
  reach: number;
  gain: number;
}

function meetingWeights(
  state: ClassicState,
  strategy: MeetingPlan,
): [bonus: number, chance: number][] {
  if (!meetingNow(state)) {
    return [[0, 1]];
  }
  if (strategy === 'full') {
    return [[20, 1]];
  }
  if (strategy === 'partial') {
    return [[-6, 1]];
  }
  if (strategy === 'miss') {
    return [[-18, 1]];
  }
  const evidence = clues(state);
  const n = Number(evidence.some((x) => x < 2)) + Number(evidence.some((x) => x >= 2));
  // Use known evidence optimally and give each unknown binary signal an even prior.
  return at(
    [
      [
        [20, 0.25],
        [-6, 0.5],
        [-18, 0.25],
      ],
      [
        [20, 0.5],
        [-6, 0.5],
      ],
      [[20, 1]],
    ],
    n,
  );
}
// Fixed common random numbers keep edits comparable and never consume game rolls.
// Each path samples unknown replies, clues and redraws. Integrate the four outcome
// probabilities directly and continue with the conditional progress/stall state.
export function planAhead(
  start: ClassicState,
  steps: PlannedStep[],
  strategy: MeetingPlan = 'evidence',
): PlanRow[] {
  const n = Math.min(steps.length, cap(start) - start.log.length, 5);
  const report = Array.from({ length: n }, () => ({
    closed: 0,
    lost: 0,
    expired: 0,
    open: 0,
    value: 0,
    progress: 0,
    reach: 0,
    gain: 0,
  }));
  if (n < 1 || end(start)) {
    return [];
  }
  const runs = 1600;
  for (let run = 0; run < runs; run++) {
    let seed = (Math.imul(run + 1, 2654435761) ^ 0x93bd6577) >>> 0;
    function random() {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      return (seed >>> 0) / 4294967296;
    }
    let state = start;
    let mass = 1 / runs;
    for (let k = 0; k < n && mass > 0; k++) {
      const step = at(steps, k);
      const row = at(report, k);
      const fixed = state.pending;
      const m = fixed?.m ?? category(0, step.m);
      const sv = fixed?.sv ?? cardForm(state, 0, step.m);
      const d = fixed?.d ?? (m === 3 ? Math.max(discount(state), step.d) : discount(state));
      const pack = fixed?.pack ?? (m === 3 ? step.pack : pkg(state));
      const x = random();
      const y = random();
      const z = random();
      const b =
        step.b < 0 ? sample(policy(state, m, d, sv), k ? x * 100 : run % 100) : category(1, step.b);
      const bonuses = meetingWeights(state, strategy);
      const bonus = at(
        bonuses,
        sample(
          bonuses.map((e) => 100 * e[1]),
          k ? y * 100 : Math.floor(run / 100) * 6.25,
        ),
      )[0];
      const pending = fixed ?? { m, d, pack, sv, ...(bonus ? { bonus } : {}) };
      const bv = step.b >= 5 ? step.b : face(state, 1, b);
      const { p } = pairing({ ...state, pending }, m, b, d, pack, pending.sv, bv);
      row.gain += (mass * at(p, 0)) / 100;
      row.value += ((mass * at(p, 0)) / 100) * price(state, d);
      row.reach += mass;
      row.lost += (mass * at(p, 3)) / 100;
      row.progress += (mass * at(p, 1)) / 100;
      mass *= (at(p, 1) + at(p, 2)) / 100;
      if (state.log.length + 1 >= cap(state)) {
        row.expired += mass;
        break;
      }
      row.open += mass;
      if (k + 1 === n) {
        break;
      }
      const o = z * (at(p, 1) + at(p, 2)) < at(p, 1) ? 1 : 2;
      const hints = [];
      const seen = clues(state);
      if (state.log.length + 1 < state.meeting) {
        if (
          !seen.some((v) => v < 2) &&
          (m === 0 || b === 0 || state.log.length + 2 === state.meeting)
        ) {
          hints.push(0);
        }
        if (
          !seen.some((v) => v >= 2) &&
          (m === 1 || m === 2 || b === 1 || b === 2 || (state.log.length > 0 && b === 0))
        ) {
          hints.push(2);
        }
      }
      const sd = fixed?.sd ?? (sv >= 5 ? face(state, 0, m) : refill(state, 0, m, random));
      const bd = bv >= 5 ? face(state, 1, b) : refill(state, 1, b, random);
      state = {
        ...state,
        pending: null,
        log: state.log.concat({ ...pending, o, b, bv, sd, bd, hints }),
      };
    }
  }
  for (let k = 0; k < n; k++) {
    const row = at(report, k);
    const last = report[k - 1];
    row.closed = row.gain + (last?.closed ?? 0);
    row.value += last?.value ?? 0;
    row.lost += last?.lost ?? 0;
  }
  return report;
}
