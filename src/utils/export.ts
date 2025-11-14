import type { AppState, Note } from '@/types';
import { columns } from '@/constants/columns';

const serializeNote = (note: Note) => ({
  ...note,
  votedBy: Array.from(note.votedBy)
});

export const exportAsJson = (state: AppState): string => {
  const notes = Array.from(state.notes.values()).map(serializeNote);
  return JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      revealed: state.revealed,
      notes
    },
    null,
    2
  );
};

export const exportAsMarkdown = (state: AppState): string => {
  const grouped = columns.map(column => ({
    column,
    notes: Array.from(state.notes.values()).filter(
      note => note.column === column.id
    )
  }));

  const lines: string[] = ['# Retro Board Export', ''];

  grouped.forEach(({ column, notes }) => {
    lines.push(`## ${column.emoji} ${column.title}`);
    if (notes.length === 0) {
      lines.push('_No notes yet._');
    } else {
      notes
        .sort((a, b) => b.votes - a.votes)
        .forEach(note => {
          const votes = note.votes ? ` (${note.votes} votes)` : '';
          lines.push(`- ${note.text}${votes}`);
        });
    }
    lines.push('');
  });

  return lines.join('\n');
};

export const exportAsCsv = (state: AppState): string => {
  const header = ['"Column"', '"Note"', '"Votes"', '"Author"', '"Created At"'];
  const rows = Array.from(state.notes.values())
    .sort((a, b) => a.createdAt - b.createdAt)
    .map(note => {
      const column = columns.find(col => col.id === note.column);
      const created = new Date(note.createdAt).toISOString();
      return [
        column ? column.title : note.column,
        note.text,
        String(note.votes),
        note.authorId,
        created
      ]
        .map(value => `"${String(value).replace(/"/g, '""')}"`)
        .join(',');
    });
  return [header.join(','), ...rows].join('\n');
};
