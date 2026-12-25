// The What if? screen. Planning never changes the match.
import { ownSecret, planMove, planPiles, SIGN, visible } from '../../engine';
import type { PlanNode, Side } from '../../engine';
import { Kind } from '../../engine/codes';
import { app, changeDraft, currentChoice, scrollToTop, viewerOf } from './app';
import { completePath, withTree } from './plan';
import type { Plan } from './plan';
import { rememberPlanning } from './storage';
import type { AppState } from './types';

/** A new reply or price needs a new tree. The guess stays as long as it is the same turn. */
export function planKey({ game, draft }: AppState): string {
  const { reply, rate, term } = draft;
  return [game.id, game.s.log.length, reply, rate, term].join('|');
}
export function currentPlan(state: AppState): Plan {
  const key = planKey(state);
  const { plan } = state;
  // The plan is cleared after every turn, so an old key can only mean another reply or price.
  return plan?.key === key
    ? plan
    : { key, guess: plan?.guess ?? null, tree: null, path: [], focus: 0 };
}

export function showTree(key: string, tree: PlanNode[]): void {
  const state = app.get();
  if (planKey(state) === key) {
    app.set({ plan: withTree(currentPlan(state), tree) });
  }
}

export function openPlanner(): void {
  rememberPlanning();
  app.set({ isPlanning: true });
}
export function openPlannerFromTop(): void {
  openPlanner();
  scrollToTop();
}
export function showBoard(): void {
  app.set({ isPlanning: false });
}

/** Follows a branch. The first tap is the player's own guess, and scores appear only after it. */
export function followBranch(level: number, option: number): void {
  const state = app.get();
  const match = state.game.s;
  const side = viewerOf(state, match);
  const plan = currentPlan(state);
  const guessed = plan.tree ? plan.tree[option]?.k : planPiles(visible(match, side), side)[option];
  const picked = [...plan.path.slice(0, level), option];
  app.set({
    plan: {
      ...plan,
      guess: level === 0 ? (plan.guess ?? guessed ?? null) : plan.guess,
      path: plan.tree ? completePath(plan.tree, picked) : picked,
      focus: level,
    },
  });
}
export function showBestLine(): void {
  const plan = currentPlan(app.get());
  if (plan.tree) {
    app.set({ plan: { ...plan, path: completePath(plan.tree, []), focus: 0 } });
  }
}

/** The option the plan starts with. Before the tree is ready, only its stack is known. */
export function plannedOpening({
  guess,
  tree,
  path,
}: Plan): { stack: number; card?: number } | null {
  if (guess === null) {
    return null;
  }
  const option = tree?.[path[0] ?? 0];
  return option ? { stack: option.k, card: option.id } : { stack: guess };
}

function cardForStack(state: AppState, side: Side, stack: number, planned?: number): number {
  const match = state.game.s;
  const { hand, bonus } = ownSecret(match, side);
  const cards = (stack === Kind.luck ? bonus : hand[stack]) ?? [];
  if (planned !== undefined && cards.includes(planned)) {
    return planned;
  }
  const { rate, term, reply } = state.draft;
  const { card } = currentChoice(state.draft, match, side);
  return planMove(match, stack, { id: card, rx: reply, rate, term }).id;
}
/** Takes the planned card to the board, ready to play. */
export function usePlannedCard(): void {
  const state = app.get();
  const opening = plannedOpening(currentPlan(state));
  if (!opening) {
    return;
  }
  const { stack } = opening;
  if (stack !== SIGN) {
    const side = viewerOf(state, state.game.s);
    changeDraft({ stack, card: cardForStack(state, side, stack, opening.card) });
  }
  app.set({ isPlanning: false });
  scrollToTop();
}
