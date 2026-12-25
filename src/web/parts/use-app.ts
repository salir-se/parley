import { useSyncExternalStore } from 'react';

import { app } from '../game/app';
import type { Store } from '../game/store';
import type { AppState } from '../game/types';

export const useStore = <T extends object>(store: Store<T>): T =>
  useSyncExternalStore(store.subscribe, store.get, store.get);

export const useApp = (): AppState => useStore(app);
