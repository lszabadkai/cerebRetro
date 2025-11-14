import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('toast-notification')
export class ToastNotification extends LitElement {
  @property({ type: String }) message = '';
  @property({ type: String, reflect: true }) variant:
    | 'default'
    | 'success'
    | 'warning'
    | 'error' = 'default';

  static styles = css`
    :host {
      display: block;
      background: rgba(15, 23, 42, 0.92);
      color: #fff;
      padding: 12px 16px;
      border-radius: var(--radius-sm);
      box-shadow: var(--shadow-md);
      min-width: 220px;
      animation: slide-in 200ms ease;
    }

    :host([variant='success']) {
      background: #10b981;
    }

    :host([variant='warning']) {
      background: #f59e0b;
    }

    :host([variant='error']) {
      background: #ef4444;
    }

    @keyframes slide-in {
      from {
        transform: translateX(20px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
  `;

  render() {
    return html`<span>${this.message}</span>`;
  }
}
