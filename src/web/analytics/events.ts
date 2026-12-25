// Everything Parley counts. Add an event here first, and to the privacy page if it says something
// new about players. Never add names, nicknames, IDs, room codes or keys.
import type { Language } from '#i18n';

export interface MatchFacts {
  mode: 'one_screen' | 'online' | 'computer' | 'watch_ai' | 'puzzle' | 'practice';
  /** Whose side the player is on. Nobody's when both sides are played on this screen. */
  side: 'seller' | 'buyer' | 'both';
  story: number;
  situation: string;
  level: 'easy' | 'medium' | 'hard';
  rounds: number;
}

export interface GameEvents {
  match_started: MatchFacts;
  match_finished: MatchFacts & {
    result: 'signed' | 'walked_away' | 'lost_trust' | 'too_risky' | 'out_of_time';
    turns: number;
    points: number;
    used_planner: boolean;
  };
  planner_opened: MatchFacts & { turn: number };
  help_opened: { topic: string };
  score_shared: { with_replay: boolean };
}

export interface PageFacts {
  language: Language;
}
