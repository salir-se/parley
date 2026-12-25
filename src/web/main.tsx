import './panda.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { startAnalytics } from './analytics/start';
import { chooseLanguage, followAddress, followFirstAddress } from './game/address';
import { finishSignIn } from './game/ai-match';
import { syncGames } from './game/library';
import { keepSaved } from './game/persistence';
import { fetchSheets } from './parts/card-art';
import { SHEETS_DELAY } from './main.config';
import { isWholeRelease } from './release';
import { App } from './screens/App';

function start(): void {
  const root = document.querySelector('#root');
  if (!root) {
    throw new Error('The page has no place for the game');
  }
  if (!chooseLanguage()) {
    return;
  }
  keepSaved();
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

  // First, so that a story opened by the address is counted too.
  startAnalytics();
  void syncGames();
  void finishSignIn();
  followFirstAddress();
  window.addEventListener('hashchange', followAddress);
  window.addEventListener('online', () => void syncGames());
  window.addEventListener('storage', ({ key }) => {
    // Another tab linked or unlinked this device, so every storage key has changed.
    if (key === 'parley-device') {
      location.reload();
    }
  });
  window.addEventListener('load', () => setTimeout(fetchSheets, SHEETS_DELAY));
}

if (isWholeRelease('__PARLEY_BUILD__', window)) {
  start();
}
