export enum MessageType {
  FULL_STATE = 'full_state',
  ADD_NOTE = 'add_note',
  UPDATE_NOTE = 'update_note',
  DELETE_NOTE = 'delete_note',
  VOTE_NOTE = 'vote_note',
  TOGGLE_REVEAL = 'toggle_reveal',
  CLEAR_BOARD = 'clear_board',
  PEER_INFO = 'peer_info',
  TYPING = 'typing',
  CURSOR_MOVE = 'cursor_move',
  CONFETTI = 'confetti',
  MOVE_NOTE = 'move_note'
}

export interface Message<T = unknown> {
  type: MessageType;
  version: number;
  timestamp: number;
  peerId: string;
  payload: T;
}
