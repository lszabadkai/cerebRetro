import type { AppState } from '@/types';
import { exportAsCsv, exportAsJson, exportAsMarkdown } from '@/utils/export';

const download = (content: string, mime: string, filename: string) => {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export type ExportFormat = 'json' | 'markdown' | 'csv';

export const exportBoard = (state: AppState, format: ExportFormat) => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

  switch (format) {
    case 'json':
      download(exportAsJson(state), 'application/json', `retro-${timestamp}.json`);
      break;
    case 'markdown':
      download(exportAsMarkdown(state), 'text/markdown', `retro-${timestamp}.md`);
      break;
    case 'csv':
      download(exportAsCsv(state), 'text/csv', `retro-${timestamp}.csv`);
      break;
  }
};
