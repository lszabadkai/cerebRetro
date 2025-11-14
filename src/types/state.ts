import type { Note } from './note';
import type { Peer } from './peer';

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected';

export interface AppState {
  notes: Map<string, Note>;
  peers: Map<string, Peer>;
  localPeerId: string | null;
  revealed: boolean;
  version: number;
  lastModified: number;
  connectionStatus: ConnectionStatus;
}
