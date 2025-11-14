import { LitElement, html, css, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { provide } from '@lit/context';
import confetti from 'canvas-confetti';
import { DEFAULT_PEER_NAME, ROOM_PREFIX } from '@/constants/config';
import { columns } from '@/constants/columns';
import { stateManager, appStateContext } from '@/state/store';
import { hydrateState, persistState } from '@/state/persistence';
import { P2PRoom } from '@/p2p/room';
import { PeerManager } from '@/p2p/peer-manager';
import { buildMessage, serializeState, deserializeState } from '@/state/sync';
import { MessageType, type AppState, type Peer, type Message, type Note } from '@/types';
import {
  createMessage,
  type AddNotePayload,
  type UpdateNotePayload,
  type DeleteNotePayload,
  type VoteNotePayload,
  type PeerInfoPayload,
  type TypingPayload,
  type CursorMovePayload,
  type ConfettiPayload,
  type MoveNotePayload
} from '@/p2p/actions';
import { applyMessage } from '@/p2p/protocol';
import { createId } from '@/utils/uuid';
import { colorFromId } from '@/utils/colors';
import { copyToClipboard } from '@/utils/clipboard';
import { exportBoard, type ExportFormat } from '@/services/export.service';
import { showToast } from '@/services/notification.service';
import { playSound } from '@/services/sound.service';
import { loadProfile, saveProfile } from '@/services/profile.service';
import { throttle } from '@/utils/throttle';

const HASH_PREFIX = '#';

@customElement('app-root')
export class AppRoot extends LitElement {
  @provide({ context: appStateContext })
  @state()
  private appState: AppState = stateManager.getState();

  @state() private roomId = '';
  @state() private isSettingsOpen = false;
  @state() private isConfirmOpen = false;
  @state() private lastSync = Date.now();
  @state() private showNamePrompt = false;
  @state() private soundEnabled = true;

  private peerManager = new PeerManager();
  private p2pRoom: P2PRoom | null = null;
  private localPeer: Peer | null = null;
  private unsubscribe: (() => void) | null = null;
  private typingTimeouts = new Map<string, number>();
  private cursorTimeouts = new Map<string, number>();

  private emitCursorMovement = throttle((payload: CursorMovePayload) => {
    this.broadcastMessage(MessageType.CURSOR_MOVE, payload);
  }, 80);

  private handlePointerMove = (event: PointerEvent) => {
    if (!this.localPeer) {
      return;
    }

    const width = window.innerWidth || 1;
    const height = window.innerHeight || 1;
    const x = Math.min(Math.max(event.clientX / width, 0), 1);
    const y = Math.min(Math.max(event.clientY / height, 0), 1);
    const cursor = {
      x: Number(x.toFixed(3)),
      y: Number(y.toFixed(3))
    };

    this.localPeer = { ...this.localPeer, cursor };
    stateManager.updatePeer(this.localPeer.id, { cursor });
    this.emitCursorMovement(cursor);
    this.scheduleCursorReset(this.localPeer.id);
  };

  private handleKeyDown = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
    ) {
      return;
    }

    const isConfettiCombo =
      (event.metaKey || event.ctrlKey) && event.shiftKey && event.code === 'KeyK';

    if (isConfettiCombo) {
      event.preventDefault();
      this.triggerConfetti(1);
    }
  };

  constructor() {
    super();
    this.roomId = this.ensureRoomId();
    this.initializeLocalPeer();
    this.hydrateFromStorage();
    this.unsubscribe = stateManager.subscribe(state => {
      this.appState = state;
      persistState(this.roomId, state);
    });
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.initializeP2P();
    if (typeof window !== 'undefined') {
      window.addEventListener('pointermove', this.handlePointerMove);
      window.addEventListener('keydown', this.handleKeyDown);
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointermove', this.handlePointerMove);
      window.removeEventListener('keydown', this.handleKeyDown);
    }
    this.clearAllTimers();
    this.p2pRoom?.disconnect();
    this.unsubscribe?.();
  }

  private ensureRoomId(): string {
    const hash = window.location.hash;
    if (hash && hash.startsWith(HASH_PREFIX + ROOM_PREFIX)) {
      return hash.slice(1);
    }
    const generated = `${ROOM_PREFIX}${createId(10)}`;
    window.location.hash = generated;
    return generated;
  }

  private initializeLocalPeer() {
    const peerId = createId(8);
    const shortId = peerId.slice(-4).toUpperCase();
    const profile = typeof window !== 'undefined' ? loadProfile() : null;
    const savedName = profile?.name?.trim();
    const hasProfile = Boolean(savedName && profile?.color);
    const color = profile?.color ?? colorFromId(peerId);
    const name = hasProfile ? (savedName as string) : `${DEFAULT_PEER_NAME} ${shortId}`;
    const peer: Peer = {
      id: peerId,
      name,
      color,
      joinedAt: Date.now()
    };
    this.localPeer = peer;
    this.peerManager.setLocalPeer(peer);
    this.showNamePrompt = !hasProfile;
    this.soundEnabled = profile?.soundEnabled ?? true;
  }

  private hydrateFromStorage() {
    const state = hydrateState(this.roomId, stateManager.getState());
    stateManager.replaceState(state);
  }

  private async initializeP2P() {
    this.p2pRoom = new P2PRoom(this.roomId);
    stateManager.setConnectionStatus('connecting');

    this.p2pRoom.setStateHandler(wireState => {
      const current = stateManager.getState();
      const merged = deserializeState(
        wireState,
        new Map(current.peers),
        current.localPeerId,
        current.connectionStatus
      );
      stateManager.replaceState(merged);
      this.lastSync = Date.now();
    });

    this.p2pRoom.setMessageHandler((message, peerId) => {
      this.handleIncomingMessage(message, peerId);
      this.lastSync = Date.now();
    });

    this.p2pRoom.setPeerJoinHandler(peerId => {
      stateManager.addPeer({
        id: peerId,
        name: `Peer ${peerId.slice(-4)}`,
        color: colorFromId(peerId),
        joinedAt: Date.now()
      });
      const currentState = stateManager.getState();
      this.p2pRoom?.broadcastState(serializeState(currentState), peerId);
      if (this.localPeer) {
        this.broadcastPeerInfo();
      }
    });
    this.p2pRoom.setPeerLeaveHandler(peerId => {
      this.clearPeerTimers(peerId);
      stateManager.removePeer(peerId);
    });

    try {
      await this.p2pRoom.connect();
      stateManager.setConnectionStatus('connected');
      this.broadcastPeerInfo();
      const currentState = stateManager.getState();
      this.p2pRoom?.broadcastState(serializeState(currentState));
    } catch (error) {
      console.error('Failed to connect to room', error);
      stateManager.setConnectionStatus('disconnected');
      showToast({ message: 'Connection failed. Working offline.', variant: 'warning' });
    }
  }

  private broadcastPeerInfo() {
    if (!this.localPeer || !this.p2pRoom) {
      return;
    }

    const state = stateManager.getState();
    const message = createMessage<PeerInfoPayload>(
      MessageType.PEER_INFO,
      this.localPeer.id,
      state.version,
      {
        name: this.localPeer.name,
        color: this.localPeer.color
      }
    );

    this.p2pRoom.broadcastMessage(message);
  }

  private broadcastMessage<T>(type: MessageType, payload: T) {
    if (!this.p2pRoom || !this.localPeer) {
      return;
    }
    const message = buildMessage(type, this.localPeer.id, stateManager.getState(), payload);
    this.p2pRoom.broadcastMessage(message);
  }

  private handleIncomingMessage(message: Message, _peerId: string) {
    applyMessage(message, {
      [MessageType.ADD_NOTE]: m => {
        stateManager.addNote({
          id: m.payload.note.id,
          column: m.payload.note.column,
          text: m.payload.note.text,
          votes: m.payload.note.votes,
          votedBy: m.payload.note.votedBy instanceof Set
            ? new Set(m.payload.note.votedBy)
            : new Set(m.payload.note.votedBy ?? []),
          revealed: m.payload.note.revealed,
          createdAt: m.payload.note.createdAt,
          authorId: m.payload.note.authorId,
          color: m.payload.note.color,
          order: m.payload.note.order ?? Date.now()
        });
      },
      [MessageType.UPDATE_NOTE]: m => {
        const updates = {
          ...m.payload.updates,
          votedBy: Array.isArray(m.payload.updates?.votedBy)
            ? new Set(m.payload.updates.votedBy as unknown as string[])
            : m.payload.updates?.votedBy
        };
        stateManager.updateNote(m.payload.id, {
          ...updates
        });
      },
      [MessageType.DELETE_NOTE]: m => {
        stateManager.deleteNote(m.payload.id);
      },
      [MessageType.VOTE_NOTE]: m => {
        stateManager.voteNote(m.payload.id, m.peerId);
      },
      [MessageType.TOGGLE_REVEAL]: m => {
        stateManager.setReveal(m.payload.revealed);
      },
      [MessageType.CLEAR_BOARD]: () => {
        stateManager.clearBoard();
      },
      [MessageType.PEER_INFO]: m => {
        stateManager.updatePeer(m.peerId, {
          name: m.payload.name,
          color: m.payload.color
        });
      },
      [MessageType.TYPING]: m => {
        const isTyping = m.payload.isTyping;
        const typingColumn = isTyping ? m.payload.column ?? null : null;
        stateManager.updatePeer(m.peerId, {
          isTyping,
          typingColumn,
          typingUpdatedAt: Date.now()
        });
        if (isTyping) {
          this.scheduleTypingReset(m.peerId);
        } else {
          this.clearTypingReset(m.peerId);
        }
      },
      [MessageType.CURSOR_MOVE]: m => {
        const x = Math.min(Math.max(m.payload.x, 0), 1);
        const y = Math.min(Math.max(m.payload.y, 0), 1);
        stateManager.updatePeer(m.peerId, {
          cursor: {
            x,
            y
          }
        });
        this.scheduleCursorReset(m.peerId);
      },
      [MessageType.CONFETTI]: m => {
        this.launchConfetti(m.payload.intensity);
      },
      [MessageType.MOVE_NOTE]: m => {
        stateManager.moveNote(m.payload.id, m.payload.toColumn, m.payload.beforeId ?? null);
      }
    });
  }

  private handleAddNote(event: CustomEvent<AddNotePayload>) {
    event.stopPropagation();
    const { note } = event.detail;
    const runtimeNote: Note = {
      id: note.id,
      column: note.column,
      text: note.text,
      votes: note.votes,
      votedBy:
        note.votedBy instanceof Set
          ? new Set(note.votedBy)
          : new Set(note.votedBy ?? []),
      revealed: note.revealed,
      createdAt: note.createdAt,
      authorId: note.authorId,
      color: note.color,
      order: note.order ?? Date.now()
    };
    stateManager.addNote(runtimeNote);
    const storedNote = stateManager.getState().notes.get(runtimeNote.id) ?? runtimeNote;
    void playSound('note-added', this.soundEnabled);
    this.broadcastMessage(MessageType.ADD_NOTE, {
      note: {
        ...storedNote,
        votedBy: Array.from(storedNote.votedBy)
      }
    });
  }

  private handleUpdateNote(event: CustomEvent<UpdateNotePayload>) {
    event.stopPropagation();
    const { id, updates } = event.detail;
    const noteUpdates = { ...updates } as Partial<Note>;
    if (updates.votedBy instanceof Set) {
      noteUpdates.votedBy = new Set(updates.votedBy);
    }
    stateManager.updateNote(id, noteUpdates);
    this.broadcastMessage(MessageType.UPDATE_NOTE, {
      id,
      updates: {
        ...updates,
        votedBy:
          updates.votedBy instanceof Set
            ? Array.from(updates.votedBy)
            : updates.votedBy
      }
    });
  }

  private handleDeleteNote(event: CustomEvent<DeleteNotePayload>) {
    event.stopPropagation();
    stateManager.deleteNote(event.detail.id);
    this.broadcastMessage(MessageType.DELETE_NOTE, event.detail);
  }

  private handleVoteNote(event: CustomEvent<VoteNotePayload>) {
    event.stopPropagation();
    if (!this.localPeer) {
      return;
    }
    stateManager.voteNote(event.detail.id, this.localPeer.id);
    void playSound('vote', this.soundEnabled);
    this.broadcastMessage(MessageType.VOTE_NOTE, event.detail);
  }

  private handleToggleReveal() {
    const next = !this.appState.revealed;
    stateManager.setReveal(next);
    void playSound('reveal', this.soundEnabled);
    this.broadcastMessage(MessageType.TOGGLE_REVEAL, { revealed: next });
  }

  private handleClearBoard() {
    stateManager.clearBoard();
    this.broadcastMessage(MessageType.CLEAR_BOARD, { confirmed: true });
  }

  private handleTyping(event: CustomEvent<TypingPayload>) {
    event.stopPropagation();
    if (!this.localPeer) {
      return;
    }
    const { isTyping } = event.detail;
    const columnId = isTyping ? event.detail.column ?? null : null;
    stateManager.updatePeer(this.localPeer.id, {
      isTyping,
      typingColumn: columnId,
      typingUpdatedAt: Date.now()
    });
    this.localPeer = {
      ...this.localPeer,
      isTyping,
      typingColumn: columnId,
      typingUpdatedAt: Date.now()
    };
    if (isTyping) {
      this.scheduleTypingReset(this.localPeer.id);
    } else {
      this.clearTypingReset(this.localPeer.id);
    }
    this.broadcastMessage(MessageType.TYPING, {
      isTyping,
      column: columnId
    });
  }

  private handleMoveNote(event: CustomEvent<MoveNotePayload>) {
    event.stopPropagation();
    const { id, toColumn, beforeId } = event.detail;
    stateManager.moveNote(id, toColumn, beforeId ?? null);
    this.broadcastMessage(MessageType.MOVE_NOTE, { id, toColumn, beforeId: beforeId ?? null });
  }

  private handleChangeSound(enabled: boolean) {
    this.soundEnabled = enabled;
    this.persistProfile();
  }

  private persistProfile() {
    if (!this.localPeer) {
      return;
    }
    saveProfile({
      name: this.localPeer.name,
      color: this.localPeer.color,
      soundEnabled: this.soundEnabled
    });
  }

  private handleProfileSubmit(event: CustomEvent<{ name: string; color: string }>) {
    event.stopPropagation();
    if (!this.localPeer) {
      return;
    }

    const name = event.detail.name.trim();
    if (!name) {
      return;
    }
    const color = event.detail.color;

    this.localPeer = { ...this.localPeer, name, color };
    stateManager.updatePeer(this.localPeer.id, { name, color });
    this.persistProfile();
    this.showNamePrompt = false;
    this.broadcastPeerInfo();
  }

  private triggerConfetti(intensity = 1) {
    this.launchConfetti(intensity);
    const payload: ConfettiPayload = {
      intensity,
      timestamp: Date.now()
    };
    this.broadcastMessage(MessageType.CONFETTI, payload);
  }

  private launchConfetti(intensity = 1) {
    const particleCount = Math.max(80, Math.round(180 * intensity));
    confetti({
      particleCount,
      spread: 70,
      ticks: 200,
      origin: { y: 0.6 },
      disableForReducedMotion: true
    });
  }

  private handleChangeName(name: string) {
    if (!this.localPeer) {
      return;
    }
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }
    this.localPeer = { ...this.localPeer, name: trimmed };
    stateManager.updatePeer(this.localPeer.id, { name: trimmed });
    this.persistProfile();
    this.broadcastPeerInfo();
  }

  private handleChangeColor(color: string) {
    if (!this.localPeer) {
      return;
    }
    this.localPeer = { ...this.localPeer, color };
    stateManager.updatePeer(this.localPeer.id, { color });
    this.persistProfile();
    this.broadcastPeerInfo();
  }

  private handleExport(format: ExportFormat) {
    exportBoard(stateManager.getState(), format);
  }

  private async handleCopyLink() {
    const url = window.location.href;
    await copyToClipboard(url);
    showToast({ message: 'Link copied to clipboard', variant: 'success' });
  }

  private toggleSettings() {
    this.isSettingsOpen = !this.isSettingsOpen;
  }

  private toggleConfirm() {
    this.isConfirmOpen = !this.isConfirmOpen;
  }

  private scheduleTypingReset(peerId: string) {
    if (typeof window === 'undefined') {
      return;
    }
    const existing = this.typingTimeouts.get(peerId);
    if (existing) {
      window.clearTimeout(existing);
    }
    const timeout = window.setTimeout(() => {
      this.typingTimeouts.delete(peerId);
      const peer = stateManager.getState().peers.get(peerId);
      if (!peer) {
        return;
      }
      stateManager.updatePeer(peerId, {
        isTyping: false,
        typingColumn: null,
        typingUpdatedAt: Date.now()
      });
      if (this.localPeer?.id === peerId) {
        this.localPeer = {
          ...this.localPeer,
          isTyping: false,
          typingColumn: null,
          typingUpdatedAt: Date.now()
        };
      }
    }, 4000);
    this.typingTimeouts.set(peerId, timeout);
  }

  private clearTypingReset(peerId: string) {
    const existing = this.typingTimeouts.get(peerId);
    if (existing) {
      window.clearTimeout(existing);
      this.typingTimeouts.delete(peerId);
    }
  }

  private scheduleCursorReset(peerId: string) {
    if (typeof window === 'undefined') {
      return;
    }
    const existing = this.cursorTimeouts.get(peerId);
    if (existing) {
      window.clearTimeout(existing);
    }
    const timeout = window.setTimeout(() => {
      this.cursorTimeouts.delete(peerId);
      const peer = stateManager.getState().peers.get(peerId);
      if (!peer) {
        return;
      }
      stateManager.updatePeer(peerId, { cursor: undefined });
      if (this.localPeer?.id === peerId) {
        this.localPeer = { ...this.localPeer, cursor: undefined };
      }
    }, 5000);
    this.cursorTimeouts.set(peerId, timeout);
  }

  private clearCursorReset(peerId: string) {
    const existing = this.cursorTimeouts.get(peerId);
    if (existing) {
      window.clearTimeout(existing);
      this.cursorTimeouts.delete(peerId);
    }
  }

  private clearPeerTimers(peerId: string) {
    this.clearTypingReset(peerId);
    this.clearCursorReset(peerId);
  }

  private clearAllTimers() {
    this.typingTimeouts.forEach(timeout => window.clearTimeout(timeout));
    this.cursorTimeouts.forEach(timeout => window.clearTimeout(timeout));
    this.typingTimeouts.clear();
    this.cursorTimeouts.clear();
  }

  static styles = css`
    :host {
      display: grid;
      grid-template-rows: auto 1fr auto;
      min-height: 100vh;
      background: var(--color-surface-subtle);
      color: var(--color-text);
    }

    main {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    @media (max-width: 640px) {
      main {
        padding: 16px;
      }
    }
  `;

  render() {
    const peerCount = this.appState.peers.size;

    return html`
      <app-header
        .roomId=${this.roomId}
        .peer=${this.localPeer}
        .peerCount=${peerCount}
        .revealed=${this.appState.revealed}
        .peers=${Array.from(this.appState.peers.values())}
        @toggle-reveal=${this.handleToggleReveal}
        @copy-link=${this.handleCopyLink}
        @open-settings=${this.toggleSettings}
        @open-clear=${this.toggleConfirm}
        @export-board=${(event: CustomEvent<{ format: ExportFormat }>) =>
          this.handleExport(event.detail.format)}
      ></app-header>
      <main>
        <retro-board
          .columns=${columns}
          .state=${this.appState}
          .localPeer=${this.localPeer}
          @add-note=${this.handleAddNote}
          @update-note=${this.handleUpdateNote}
          @delete-note=${this.handleDeleteNote}
          @vote-note=${this.handleVoteNote}
          @typing=${this.handleTyping}
          @move-note=${this.handleMoveNote}
        ></retro-board>
      </main>
      <peer-cursors
        .peers=${Array.from(this.appState.peers.values())}
        .localPeerId=${this.localPeer?.id ?? null}
      ></peer-cursors>
      <status-bar
        .connectionStatus=${this.appState.connectionStatus}
        .peerCount=${peerCount}
        .lastSync=${this.lastSync}
      ></status-bar>
      ${this.isSettingsOpen
        ? html`<settings-modal
            .peer=${this.localPeer}
            .soundEnabled=${this.soundEnabled}
            @close=${this.toggleSettings}
            @change-name=${(event: CustomEvent<string>) =>
              this.handleChangeName(event.detail)}
            @change-color=${(event: CustomEvent<string>) =>
              this.handleChangeColor(event.detail)}
            @change-sound=${(event: CustomEvent<boolean>) =>
              this.handleChangeSound(event.detail)}
          ></settings-modal>`
        : nothing}
      ${this.isConfirmOpen
        ? html`<confirm-modal
            message="Clear the entire board?"
            confirmLabel="Clear"
            @cancel=${this.toggleConfirm}
            @confirm=${() => {
              this.toggleConfirm();
              this.handleClearBoard();
            }}
          ></confirm-modal>`
        : nothing}
      ${this.showNamePrompt && this.localPeer
        ? html`<name-prompt
            .initialName=${this.localPeer.name}
            .initialColor=${this.localPeer.color}
            @submit-profile=${this.handleProfileSubmit}
          ></name-prompt>`
        : nothing}
      <toast-container></toast-container>
    `;
  }
}
