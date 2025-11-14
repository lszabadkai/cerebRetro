export const formatRelativeTime = (timestamp: number): string => {
  const delta = Date.now() - timestamp;

  if (delta < 5_000) {
    return 'just now';
  }

  if (delta < 60_000) {
    const seconds = Math.floor(delta / 1_000);
    return `${seconds} second${seconds === 1 ? '' : 's'} ago`;
  }

  if (delta < 3_600_000) {
    const minutes = Math.floor(delta / 60_000);
    return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  }

  if (delta < 86_400_000) {
    const hours = Math.floor(delta / 3_600_000);
    return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  }

  if (delta < 2_592_000_000) {
    const days = Math.floor(delta / 86_400_000);
    return `${days} day${days === 1 ? '' : 's'} ago`;
  }

  const date = new Date(timestamp);
  return date.toLocaleString();
};
