import { app } from './app';
import { archiveGame } from './library';
import { rememberClosedStory } from './progress';
import { saveRecording, saveSession } from './storage';
import type { Game, Recording } from './types';

const recordingOf = ({ practice, model, id, date, mode, seat, s }: Game): Recording => ({
  ...{ practice, model, id, date, mode, seat, s },
});

function save(game: Game): void {
  rememberClosedStory(game);
  let isSaved = saveSession(game);
  if (game.s.log.length > 0) {
    const recording = recordingOf(game);
    isSaved = saveRecording(recording) && isSaved;
    void archiveGame(recording);
  }
  if (!isSaved) {
    app.set({ saveFailed: true });
  }
}

/** Saves the match whenever it changes, so no command has to remember to. */
export function keepSaved(): void {
  let saved: Game | null = null;
  const saveChanges = (): void => {
    const { hasMatch, game } = app.get();
    if (hasMatch && game !== saved) {
      saved = game;
      save(game);
    }
  };
  saveChanges();
  app.subscribe(saveChanges);
}
