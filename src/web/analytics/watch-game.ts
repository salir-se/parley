// Turns changes of the game into events, so that no command has to remember to count anything.
import { cap, scoreDeal, stories } from '#engine';
import type { MatchView } from '#engine';
import { SELLER } from '#engine/codes';
import { app, isAtMenu, mustReadStory } from '@/game/app';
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

/** What the player is looking at. */
function screenOf(state: AppState): string {
  if (state.dialog) {
    return state.dialog.kind;
  }
  if (isAtMenu(state)) {
    return 'start';
  }
  if (state.playback) {
    return 'replay';
  }
  if (state.isPlanning) {
    return 'planner';
  }
  if (mustReadStory(state)) {
    return 'story';
  }
  return state.game.s.over ? 'result' : 'board';
}

/** A resumed match keeps its state, and connecting an AI model only changes the ID. */
const isNewMatch = (before: AppState, now: AppState): boolean =>
  now.hasMatch && now.game.id !== before.game.id && now.game.s !== before.game.s;

const hasNewTurn = (before: AppState, now: AppState): boolean =>
  !now.playback &&
  now.game.id === before.game.id &&
  now.game.s.log.length > before.game.s.log.length;

/** Counts everything that happens from now on. */
export function watchGame(): void {
  let before = app.get();
  let usedPlanner = false;
  track('screen_opened', { screen: screenOf(before) });

  app.subscribe(() => {
    const now = app.get();
    const previous = before;
    before = now;
    const { game } = now;

    if (isNewMatch(previous, now)) {
      usedPlanner = false;
      track('match_started', factsOf(game));
    }
    if (now.isPlanning && !previous.isPlanning) {
      usedPlanner = true;
      track('planner_opened', { ...factsOf(game), turn: game.s.log.length + 1 });
    }
    if (hasNewTurn(previous, now)) {
      track('turn_played', { ...factsOf(game), turn: game.s.log.length });
    }
    const screen = screenOf(now);
    if (screen !== screenOf(previous)) {
      track('screen_opened', { screen });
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
