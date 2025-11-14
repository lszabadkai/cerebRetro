import { createContext } from '@lit/context';
import type { AppState, Note, Peer } from '@/types';

const createInitialState = (): AppState => ({
  notes: new Map(),
  peers: new Map(),
  localPeerId: null,
  revealed: false,
  version: 0,
  lastModified: Date.now(),
  connectionStatus: 'disconnected'
});

export const appStateContext = createContext<AppState>('app-state');

export type StateListener = (state: AppState) => void;

export class StateManager {
  private state: AppState = createInitialState();
  private listeners = new Set<StateListener>();

  getState(): AppState {
    return this.state;
  }

  setState(updates: Partial<AppState>) {
    this.state = { ...this.state, ...updates };
    this.notify();
  }

  replaceState(next: AppState) {
    this.state = next;
    this.notify();
  }

  subscribe(listener: StateListener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach(listener => listener(this.state));
  }

  setConnectionStatus(status: AppState['connectionStatus']) {
    this.setState({ connectionStatus: status });
  }

  setLocalPeerId(peerId: string) {
    this.setState({ localPeerId: peerId });
  }

  addNote(note: Note) {
    const notes = new Map(this.state.notes);
    notes.set(note.id, note);
    this.setState({
      notes,
      version: this.state.version + 1,
      lastModified: Date.now()
    });
  }

  updateNote(id: string, updates: Partial<Note>) {
    const notes = new Map(this.state.notes);
    const current = notes.get(id);
    if (!current) {
      return;
    }
    notes.set(id, { ...current, ...updates });
    this.setState({
      notes,
      version: this.state.version + 1,
      lastModified: Date.now()
    });
  }

  deleteNote(id: string) {
    if (!this.state.notes.has(id)) {
      return;
    }
    const notes = new Map(this.state.notes);
    notes.delete(id);
    this.setState({
      notes,
      version: this.state.version + 1,
      lastModified: Date.now()
    });
  }

  voteNote(id: string, peerId: string) {
    const current = this.state.notes.get(id);
    if (!current || current.votedBy.has(peerId)) {
      return;
    }
    const votedBy = new Set(current.votedBy);
    votedBy.add(peerId);
    this.updateNote(id, {
      votes: current.votes + 1,
      votedBy
    });
  }

  clearVotes(id: string) {
    const current = this.state.notes.get(id);
    if (!current) {
      return;
    }
    this.updateNote(id, {
      votes: 0,
      votedBy: new Set()
    });
  }

  clearBoard() {
    this.setState({
      notes: new Map(),
      version: this.state.version + 1,
      lastModified: Date.now()
    });
  }

  setReveal(revealed: boolean) {
    const notes = new Map(this.state.notes);
    notes.forEach((note, id) => {
      notes.set(id, { ...note, revealed });
    });
    this.setState({
      notes,
      revealed,
      version: this.state.version + 1,
      lastModified: Date.now()
    });
  }

  toggleReveal() {
    this.setReveal(!this.state.revealed);
  }

  addPeer(peer: Peer) {
    const peers = new Map(this.state.peers);
    peers.set(peer.id, peer);
    this.setState({ peers });
  }

  updatePeer(id: string, updates: Partial<Peer>) {
    const peers = new Map(this.state.peers);
    const current = peers.get(id);
    if (!current) {
      return;
    }
    peers.set(id, { ...current, ...updates });
    this.setState({ peers });
  }

  removePeer(peerId: string) {
    const peers = new Map(this.state.peers);
    peers.delete(peerId);
    this.setState({ peers });
  }

  reset() {
    this.replaceState(createInitialState());
  }
}

export const stateManager = new StateManager();
