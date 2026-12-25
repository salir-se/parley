// Turns changes of the game into events, so that no command has to remember to count anything.
import { cap, scoreDeal, stories } from '#engine';
import type { MatchView } from '#engine';
import { SELLER } from '#engine/codes';
import { app } from '@/game/app';
import { hasOwnSeat, Mode } from '@/game/modes';
import type { AppState, Game } from '@/game/types';
import { track } from './analytics';
import type { AnalyticsEventMap } from './events';
import { SITUATION_NAMES } from './watch-game.config';

type MatchFacts = AnalyticsEventMap['match_started'];

const modeNames = {
  [Mode.sharedScreen]: 'one_screen',
  [Mode.online]: 'online',
  [Mode.computer]: 'computer',
  [Mode.watchAi]: 'watch_ai',
} as const;
const helpDialogs: readonly string[] = ['guide', 'planHelp', 'cards'];
const isHelp = (kind: string): boolean => helpDialogs.includes(kind);
const levelNames = ['easy', 'medium', 'hard'] as const;
const resultNames = {
  signed: 'signed',
  walk: 'walked_away',
  trust: 'lost_trust',
  risk: 'too_risky',
  time: 'out_of_time',
} as const;

function modeOf({ mode, practice, s: match }: Game): MatchFacts['mode'] {
  if (match.challenge) {
    return 'puzzle';
  }
  return practice ? 'practice' : modeNames[mode];
}
function sideOf({ mode, seat }: Game): MatchFacts['side'] {
  if (!hasOwnSeat(mode)) {
    return 'both';
  }
  return seat === SELLER ? 'seller' : 'buyer';
}
function factsOf(game: Game): MatchFacts {
  const [situation, level] = stories[game.s.c] ?? [0, 0];
  return {
    mode: modeOf(game),
    side: sideOf(game),
    story: game.s.c,
    situation: SITUATION_NAMES[situation] ?? String(situation),
    level: levelNames[level],
    rounds: cap(game.s),
  };
}

function resultOf({ over }: MatchView): AnalyticsEventMap['match_finished']['result'] | null {
  return over === '' ? null : resultNames[over];
}

/** A resumed match keeps its state, and connecting an AI model only changes the ID. */
const isNewMatch = (before: AppState, now: AppState): boolean =>
  now.hasMatch && now.game.id !== before.game.id && now.game.s !== before.game.s;

/** Counts everything that happens from now on. */
export function watchGame(): void {
  let before = app.get();
  let usedPlanner = false;

  app.subscribe(() => {
    const now = app.get();
    const previous = before;
    before = now;
    const { game, dialog } = now;

    if (isNewMatch(previous, now)) {
      usedPlanner = false;
      track('match_started', factsOf(game));
    }
    if (now.isPlanning && !previous.isPlanning) {
      usedPlanner = true;
      track('planner_opened', { ...factsOf(game), turn: game.s.log.length + 1 });
    }
    if (dialog && dialog.kind !== previous.dialog?.kind && isHelp(dialog.kind)) {
      track('help_opened', { topic: dialog.kind });
    }
    const result = resultOf(game.s);
    const wasPlaying = previous.game.id === game.id && resultOf(previous.game.s) === null;
    if (result && wasPlaying) {
      const { points } = scoreDeal(game.s);
      const turns = game.s.log.length;
      track('match_finished', {
        ...factsOf(game),
        result,
        turns,
        points,
        used_planner: usedPlanner,
      });
    }
  });
}
