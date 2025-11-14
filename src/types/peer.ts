import type { ColumnType } from './note';

export interface Peer {
  id: string;
  name: string;
  color: string;
  joinedAt: number;
  isTyping?: boolean;
  typingColumn?: ColumnType | null;
  typingUpdatedAt?: number;
  cursor?: {
    x: number;
    y: number;
  };
}
