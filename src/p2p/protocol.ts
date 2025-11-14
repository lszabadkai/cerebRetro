import { MessageType, type Message } from '@/types/messages';
import type {
  AddNotePayload,
  UpdateNotePayload,
  DeleteNotePayload,
  VoteNotePayload,
  ToggleRevealPayload,
  ClearBoardPayload,
  PeerInfoPayload,
  TypingPayload
} from './actions';

export type MessageHandlers = {
  [MessageType.ADD_NOTE]: (message: Message<AddNotePayload>) => void;
  [MessageType.UPDATE_NOTE]: (message: Message<UpdateNotePayload>) => void;
  [MessageType.DELETE_NOTE]: (message: Message<DeleteNotePayload>) => void;
  [MessageType.VOTE_NOTE]: (message: Message<VoteNotePayload>) => void;
  [MessageType.TOGGLE_REVEAL]: (message: Message<ToggleRevealPayload>) => void;
  [MessageType.CLEAR_BOARD]: (message: Message<ClearBoardPayload>) => void;
  [MessageType.PEER_INFO]: (message: Message<PeerInfoPayload>) => void;
  [MessageType.TYPING]: (message: Message<TypingPayload>) => void;
};

export const applyMessage = (
  message: Message,
  handlers: Partial<MessageHandlers>
) => {
  const handler = handlers[message.type as keyof MessageHandlers];
  if (handler) {
    handler(message as never);
  }
};
