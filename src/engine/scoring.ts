import { SIDES } from './at';
import { isQuestion } from './card-effects';
import { isTrick, TRICK_COST } from './card-rules';
import { BUYER, Clue, FIRST_LUCK_CARD, Kind, SELLER } from './codes';
import { cash } from './match';
import { canAgree } from './scenarios';
import type { LogEntry, MatchView, Score, Secret, Side } from './types';

/** Trust from here on earns a badge and makes the deal worth a little more. */
const HIGH_TRUST = 65;

/** Good negotiators ask before they talk price. Each side earns this on its own turns. */
export function askedFirst(state: MatchView, side: Side): boolean {
  const own = state.log.filter((entry) => entry.i === side);
  const firstQuestion = own.findIndex((entry) => isQuestion(side, entry.id));
  const firstPrice = own.findIndex((entry) => entry.kind === Kind.price);

  return firstQuestion >= 0 && (firstPrice < 0 || firstQuestion < firstPrice);
}

export const tricks = (state: MatchView): LogEntry[] =>
  state.cards
    ? state.log.filter((entry) => entry.id < FIRST_LUCK_CARD && isTrick(entry.i, entry.id))
    : [];

/** Leaving is a good result when no price could have worked. */
export function goodWalk(state: MatchView): boolean {
  // Look at the ending first: a publicly shared replay has no secrets to look at.
  if (state.over !== 'walk' || !state.story) {
    return false;
  }
  const [seller, buyer] = state.secret;
  return seller !== null && buyer !== null && !canAgree(seller.money, buyer.money);
}

/** Points for leaving reward finding out first that nothing fits. */
function walkPoints(state: MatchView): number {
  const leaver = state.log.at(-1)?.i ?? 0;
  const knew = state.secret[leaver]?.intel.includes(Clue.price);
  const lowestTrust = Math.min(...state.trust);

  return Math.round(
    (knew ? 55 : 15) + (askedFirst(state, leaver) ? 20 : 0) + (25 * lowestTrust) / 100,
  );
}

/** What the deal is worth to one side, in percent of the list price. */
function sideGain(state: MatchView, side: Side, secret: Secret): number {
  const room = side === SELLER ? state.rate - secret.money : secret.money - state.rate;

  return (
    room +
    2 +
    (state.term === secret.priority ? 5 : 0) +
    (state.seen[Kind.benefit] ? 3 : 0) +
    (state.trust[side] >= HIGH_TRUST ? 2 : 0) +
    (state.log.length <= 2 * secret.by ? 3 : 0)
  );
}

export function scoreDeal(state: MatchView): Score {
  const nothing: Score = { share: [0, 0], gain: [0, 0], total: 0, points: 0 };
  if (goodWalk(state)) {
    return { ...nothing, points: walkPoints(state) };
  }

  const [seller, buyer] = state.secret;
  if (!state.signed || !seller || !buyer) {
    return nothing;
  }

  const sellerGain = cash(state, sideGain(state, SELLER, seller));
  const buyerGain = cash(state, sideGain(state, BUYER, buyer));
  const total = sellerGain + buyerGain;
  const sellerShare = Math.round((100 * sellerGain) / total);

  const cardsPlayed = state.count[0] + state.count[1];
  const questions = 20 * SIDES.filter((side) => askedFirst(state, side)).length;
  const value = (25 * total) / cash(state, buyer.money - seller.money + 30);
  const fairness = 20 * (1 - Math.abs(50 - sellerShare) / 50);
  const speed = 5 * Math.min(1, 8 / Math.max(1, cardsPlayed));
  const trust = (10 * (state.trust[0] + state.trust[1])) / 200;
  const points = Math.round(questions + value + fairness + speed + trust);

  return {
    share: [sellerShare, 100 - sellerShare],
    gain: [sellerGain, buyerGain],
    total,
    points: Math.max(0, points - TRICK_COST * tricks(state).length),
  };
}

/** Badges for a signed deal, one bit each, in the order the screens name them. */
export function achievements(state: MatchView): number {
  if (!state.signed) {
    return 0;
  }

  const { share } = scoreDeal(state);
  const checks = [
    true,
    Math.abs(share[0] - 50) <= 5,
    state.count[0] + state.count[1] <= 4,
    state.log.some((entry) => entry.before.crisis.some(Boolean)),
    state.secret.every((secret) => secret !== null && state.log.length <= secret.by),
    state.trust.every((trust) => trust >= HIGH_TRUST),
    state.secret.some((secret) => secret !== null && secret.intel.length >= 3),
  ];

  return checks.reduce((mask, earned, bit) => mask + (earned ? 2 ** bit : 0), 0);
}
