import type { AppState, ConnectionStatus, Note, Peer } from '@/types';
import { MessageType, type Message } from '@/types';

export const buildMessage = <T>(
  type: MessageType,
  peerId: string,
  state: AppState,
  payload: T
): Message<T> => ({
  type,
  peerId,
  payload,
  version: state.version,
  timestamp: Date.now()
});

export type NoteUpdatePayload = {
  id: string;
  updates: Partial<Note>;
};

export type SerializedNote = Omit<Note, 'votedBy'> & { votedBy: string[] };

export interface SerializedState {
  notes: SerializedNote[];
  revealed: boolean;
  version: number;
  lastModified: number;
}

export const serializeState = (state: AppState): SerializedState => ({
  notes: Array.from(state.notes.values()).map(note => ({
    ...note,
    votedBy: Array.from(note.votedBy)
  })),
  revealed: state.revealed,
  version: state.version,
  lastModified: state.lastModified
});

export const deserializeState = (
  wire: SerializedState,
  peers: Map<string, Peer>,
  localPeerId: string | null,
  connectionStatus: ConnectionStatus
): AppState => {
  const notes = new Map<string, Note>();
  wire.notes.forEach(note => {
    const normalizedOrder = typeof note.order === 'number' ? note.order : notes.size;
    notes.set(note.id, {
      ...note,
      order: normalizedOrder,
      votedBy: new Set(note.votedBy)
    });
  });

  return {
    notes,
    peers,
    localPeerId,
    revealed: wire.revealed,
    version: wire.version,
    lastModified: wire.lastModified,
    connectionStatus
  };
};
