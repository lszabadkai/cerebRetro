import type { Message } from '@/types/messages';
import { MessageType } from '@/types/messages';
import type { Note } from '@/types';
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
}

export type AppMessagePayload =
  | AddNotePayload
  | UpdateNotePayload
  | DeleteNotePayload
  | VoteNotePayload
  | ToggleRevealPayload
  | ClearBoardPayload
  | PeerInfoPayload
  | TypingPayload;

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
