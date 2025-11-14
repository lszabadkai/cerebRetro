const palette = [
  '#ef4444',
  '#f97316',
  '#f59e0b',
  '#10b981',
  '#14b8a6',
  '#3b82f6',
  '#6366f1',
  '#a855f7',
  '#ec4899',
  '#f472b6',
  '#22d3ee',
  '#8b5cf6'
];

export const colorFromId = (id: string): string => {
  if (!id) {
    return palette[0];
  }
  const sum = id
    .split('')
    .map(char => char.charCodeAt(0))
    .reduce((acc, value) => acc + value, 0);
  return palette[sum % palette.length];
};
