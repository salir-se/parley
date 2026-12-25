// Matches are saved with these numbers, so they can never change.
export const Mode = { sharedScreen: 0, online: 1, computer: 2, watchAi: 3 } as const;
export type Mode = (typeof Mode)[keyof typeof Mode];
export const MODES = [Mode.sharedScreen, Mode.online, Mode.computer, Mode.watchAi] as const;

/** The leaderboard has two more lists, after those of the modes. */
export const PUZZLE_BOARD = 4;
export const PRACTICE_BOARD = 5;

export const DEFAULT_ROUNDS = 5;

/** One person plays one side, against a friend online or the computer. */
export const hasOwnSeat = (mode: Mode): boolean => mode === Mode.online || mode === Mode.computer;
