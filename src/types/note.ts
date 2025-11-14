export type ColumnType = 'went-well' | 'to-improve' | 'actions';

export interface Note {
  id: string;
  column: ColumnType;
  text: string;
  votes: number;
  votedBy: Set<string>;
  revealed: boolean;
  createdAt: number;
  authorId: string;
  order: number;
  color?: string;
}

export interface Column {
  id: ColumnType;
  title: string;
  emoji: string;
  color: string;
}
