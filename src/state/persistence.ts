import type { AppState } from '@/types';
import { loadState, mergeState, saveState } from '@/services/storage.service';

export const hydrateState = (roomId: string, current: AppState): AppState => {
  const persisted = loadState(roomId);
  if (!persisted) {
    return current;
  }
  return mergeState(current, persisted);
};

export const persistState = (roomId: string, state: AppState) => {
  saveState(roomId, state);
};
