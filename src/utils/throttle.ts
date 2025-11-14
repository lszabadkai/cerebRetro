export const throttle = <T extends (...args: never[]) => void>(fn: T, interval = 100) => {
  let lastCall = 0;
  let trailingTimeout: number | null = null;
  let lastArgs: Parameters<T> | null = null;

  const invoke = (args: Parameters<T>) => {
    lastCall = Date.now();
    fn(...args);
  };

  return (...args: Parameters<T>) => {
    const now = Date.now();
    const remaining = interval - (now - lastCall);
    lastArgs = args;

    if (remaining <= 0) {
      if (trailingTimeout) {
        window.clearTimeout(trailingTimeout);
        trailingTimeout = null;
      }
      invoke(args);
    } else if (!trailingTimeout) {
      trailingTimeout = window.setTimeout(() => {
        trailingTimeout = null;
        if (lastArgs) {
          invoke(lastArgs);
          lastArgs = null;
        }
      }, remaining);
    }
  };
};
