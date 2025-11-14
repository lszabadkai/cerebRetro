import { createContext } from '@lit/context';
import type { AppState, Note, Peer, ColumnType } from '@/types';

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
    const nextNote = this.ensureOrder(note, notes);
    notes.set(nextNote.id, nextNote);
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

  moveNote(id: string, toColumn: ColumnType, beforeId: string | null) {
    const currentNote = this.state.notes.get(id);
    if (!currentNote) {
      return;
    }

    const notes = new Map(this.state.notes);

    const fromColumn = currentNote.column;
    let updatedNote: Note = { ...currentNote, column: toColumn };

    notes.set(id, updatedNote);

    const orderValue = (note: Note) => (typeof note.order === 'number' ? note.order : note.createdAt);
    const columnSorter = (a: Note, b: Note) => orderValue(a) - orderValue(b) || a.createdAt - b.createdAt;

    const rebuildOrders = (columnId: ColumnType) => {
      const columnNotes = Array.from(notes.values())
        .filter(note => note.column === columnId)
        .sort(columnSorter);

      columnNotes.forEach((note, index) => {
        if (note.id === id) {
          return;
        }
        if (note.order !== index) {
          notes.set(note.id, { ...note, order: index });
        }
      });
    };

    const targetNotes = Array.from(notes.values())
      .filter(note => note.column === toColumn && note.id !== id)
      .sort(columnSorter);

    const insertIndex = beforeId ? targetNotes.findIndex(note => note.id === beforeId) : -1;
    if (insertIndex >= 0) {
      targetNotes.splice(insertIndex, 0, updatedNote);
    } else {
      targetNotes.push(updatedNote);
    }

    targetNotes.forEach((note, index) => {
      const isMovedNote = note.id === id;
      const next = isMovedNote
        ? { ...updatedNote, order: index, column: toColumn }
        : { ...note, order: index };
      notes.set(next.id, next);
      if (isMovedNote) {
        updatedNote = next;
      }
    });

    if (fromColumn !== toColumn) {
      rebuildOrders(fromColumn);
    }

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

  private ensureOrder(note: Note, notes: Map<string, Note>): Note {
    if (typeof note.order === 'number') {
      return note;
    }

    const orderValue = (existing: Note) =>
      typeof existing.order === 'number' ? existing.order : existing.createdAt;

    const columnNotes = Array.from(notes.values())
      .filter(existing => existing.column === note.column)
      .sort((a, b) => orderValue(a) - orderValue(b) || a.createdAt - b.createdAt);

    const nextOrder = columnNotes.length > 0
      ? (typeof columnNotes[columnNotes.length - 1].order === 'number'
          ? (columnNotes[columnNotes.length - 1].order as number) + 1
          : columnNotes.length)
      : 0;
    return { ...note, order: nextOrder };
  }
}

export const stateManager = new StateManager();
