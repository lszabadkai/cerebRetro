export const debounce = <T extends (...args: never[]) => void>(
  fn: T,
  wait = 200
) => {
  let timeout: number | null = null;
  return (...args: Parameters<T>) => {
    if (timeout !== null) {
      window.clearTimeout(timeout);
    }
    timeout = window.setTimeout(() => {
      timeout = null;
      fn(...args);
    }, wait);
  };
};
