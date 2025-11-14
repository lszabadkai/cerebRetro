export interface ToastOptions {
  message: string;
  variant?: 'default' | 'success' | 'warning' | 'error';
  duration?: number;
}

const TOAST_EVENT = 'toast:show';

export const showToast = (options: ToastOptions) => {
  window.dispatchEvent(
    new CustomEvent(TOAST_EVENT, {
      detail: options
    })
  );
};

export const subscribeToasts = (
  handler: (options: ToastOptions) => void
): (() => void) => {
  const listener = (event: Event) => {
    handler((event as CustomEvent<ToastOptions>).detail);
  };

  window.addEventListener(TOAST_EVENT, listener as EventListener);
  return () => window.removeEventListener(TOAST_EVENT, listener as EventListener);
};
