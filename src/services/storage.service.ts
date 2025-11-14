import { LOCAL_STORAGE_NAMESPACE } from '@/constants/config';
import type { AppState, Note } from '@/types';

interface PersistedNote extends Omit<Note, 'votedBy'> {
  votedBy: string[];
}

interface PersistedState {
  notes: PersistedNote[];
  revealed: boolean;
  version: number;
  lastModified: number;
}

const buildKey = (roomId: string) => `${LOCAL_STORAGE_NAMESPACE}:${roomId}`;

export const loadState = (roomId: string): PersistedState | null => {
  try {
    const raw = localStorage.getItem(buildKey(roomId));
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as PersistedState;
  } catch (error) {
    console.warn('Failed to load state from storage', error);
    return null;
  }
};

export const saveState = (roomId: string, state: AppState): void => {
  try {
    const payload: PersistedState = {
      notes: Array.from(state.notes.values()).map(note => ({
        ...note,
        votedBy: Array.from(note.votedBy)
      })),
      revealed: state.revealed,
      version: state.version,
      lastModified: state.lastModified
    };
    localStorage.setItem(buildKey(roomId), JSON.stringify(payload));
  } catch (error) {
    console.warn('Failed to save state to storage', error);
  }
};

export const clearState = (roomId: string): void => {
  try {
    localStorage.removeItem(buildKey(roomId));
  } catch (error) {
    console.warn('Failed to clear state', error);
  }
};

export const mergeState = (
  state: AppState,
  persisted: PersistedState
): AppState => {
  if (persisted.version <= state.version) {
    return state;
  }

  const notes = new Map<string, Note>();
  persisted.notes.forEach(note => {
    const order = typeof note.order === 'number' ? note.order : notes.size;
    notes.set(note.id, {
      ...note,
      order,
      votedBy: new Set(note.votedBy)
    });
  });

  return {
    ...state,
    notes,
    revealed: persisted.revealed,
    version: persisted.version,
    lastModified: persisted.lastModified
  };
};
