import { joinRoom, type Room } from 'trystero';
import type { SerializedState } from '@/state/sync';
import type { Message } from '@/types/messages';
import { APP_ID } from '@/constants/config';
import { stunServers } from '@/constants/stun-servers';

export type StateHandler = (state: SerializedState, peerId: string) => void;
export type MessageHandler = (message: Message<any>, peerId: string) => void;
export type PeerHandler = (peerId: string) => void;

export class P2PRoom {
  private room: Room | null = null;
  private sendFullState: ((state: SerializedState, peerId?: string) => void) | null = null;
  private sendMessage: ((message: Message<any>, peerId?: string) => void) | null = null;
  private onStateReceived: StateHandler | null = null;
  private onMessageReceived: MessageHandler | null = null;
  private onPeerJoined: PeerHandler | null = null;
  private onPeerLeft: PeerHandler | null = null;

  constructor(private roomId: string) {}

  async connect() {
    const config = {
      appId: APP_ID,
      rtcConfig: {
        iceServers: stunServers
      }
    } as const;

    this.room = joinRoom(config, this.roomId);

    const [sendFullState, receiveFullState] = this.room.makeAction<any>('full_state');
    const [sendMessage, receiveMessage] = this.room.makeAction<any>('message');

    this.sendFullState = (state, targetPeerId) => {
      if (!this.room) {
        return;
      }
      if (targetPeerId) {
        sendFullState(state, targetPeerId);
      } else {
        sendFullState(state);
      }
    };

    this.sendMessage = (message, targetPeerId) => {
      if (!this.room) {
        return;
      }
      if (targetPeerId) {
        sendMessage(message, targetPeerId);
      } else {
        sendMessage(message);
      }
    };

    receiveFullState((state: SerializedState, peerId: string) => {
      this.onStateReceived?.(state, peerId);
    });

    receiveMessage((message: Message<any>, peerId: string) => {
      this.onMessageReceived?.(message, peerId);
    });

    this.room.onPeerJoin((peerId: string) => {
      this.onPeerJoined?.(peerId);
    });

    this.room.onPeerLeave((peerId: string) => {
      this.onPeerLeft?.(peerId);
    });
  }

  setStateHandler(handler: StateHandler) {
    this.onStateReceived = handler;
  }

  setMessageHandler(handler: MessageHandler) {
    this.onMessageReceived = handler;
  }

  setPeerJoinHandler(handler: PeerHandler) {
    this.onPeerJoined = handler;
  }

  setPeerLeaveHandler(handler: PeerHandler) {
    this.onPeerLeft = handler;
  }

  broadcastState(state: SerializedState, targetPeerId?: string) {
    this.sendFullState?.(state, targetPeerId);
  }

  broadcastMessage(message: Message<any>, targetPeerId?: string) {
    this.sendMessage?.(message, targetPeerId);
  }

  disconnect() {
    this.room?.leave();
    this.room = null;
    this.sendFullState = null;
    this.sendMessage = null;
  }
}
