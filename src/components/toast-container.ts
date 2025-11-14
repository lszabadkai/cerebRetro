import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import {
  subscribeToasts,
  type ToastOptions
} from '@/services/notification.service';
import { createId } from '@/utils/uuid';

interface ToastEntry extends ToastOptions {
  id: string;
}

@customElement('toast-container')
export class ToastContainer extends LitElement {
  @state() private toasts: ToastEntry[] = [];
  private unsubscribe: (() => void) | null = null;

  static styles = css`
    :host {
      position: fixed;
      top: 24px;
      right: 24px;
      display: grid;
      gap: 12px;
      z-index: 999;
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    this.unsubscribe = subscribeToasts(options => this.addToast(options));
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.unsubscribe?.();
  }

  render() {
    return html`${this.toasts.map(
      toast => html`<toast-notification
        .message=${toast.message}
        .variant=${toast.variant ?? 'default'}
      ></toast-notification>`
    )}`;
  }

  private addToast(options: ToastOptions) {
    const entry: ToastEntry = {
      id: createId(6),
      duration: options.duration ?? 3000,
      variant: options.variant ?? 'default',
      message: options.message
    };
    this.toasts = [...this.toasts, entry];
    window.setTimeout(() => this.dismiss(entry.id), entry.duration);
  }

  private dismiss(id: string) {
    this.toasts = this.toasts.filter(toast => toast.id !== id);
  }
}
