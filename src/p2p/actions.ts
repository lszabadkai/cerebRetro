import type { Message } from '@/types/messages';
import { MessageType } from '@/types/messages';
import type { Note, ColumnType } from '@/types';
import type { SerializedNote } from '@/state/sync';

export interface AddNotePayload {
  note: SerializedNote | Note;
}

export interface UpdateNotePayload {
  id: string;
  updates: Partial<Omit<Note, 'votedBy'>> & { votedBy?: string[] | Set<string> };
}

export interface DeleteNotePayload {
  id: string;
}

export interface VoteNotePayload {
  id: string;
}

export interface ToggleRevealPayload {
  revealed: boolean;
}

export interface ClearBoardPayload {
  confirmed: boolean;
}

export interface PeerInfoPayload {
  name: string;
  color: string;
}

export interface TypingPayload {
  isTyping: boolean;
  column: ColumnType | null;
}

export interface CursorMovePayload {
  x: number;
  y: number;
}

export interface ConfettiPayload {
  intensity: number;
  timestamp: number;
}

export interface MoveNotePayload {
  id: string;
  toColumn: Note['column'];
  beforeId: string | null;
}

export type AppMessagePayload =
  | AddNotePayload
  | UpdateNotePayload
  | DeleteNotePayload
  | VoteNotePayload
  | ToggleRevealPayload
  | ClearBoardPayload
  | PeerInfoPayload
  | TypingPayload
  | CursorMovePayload
  | ConfettiPayload
  | MoveNotePayload;

export const createMessage = <T extends AppMessagePayload>(
  type: MessageType,
  peerId: string,
  version: number,
  payload: T
): Message<T> => ({
  type,
  version,
  timestamp: Date.now(),
  peerId,
  payload
});
