import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('confirm-modal')
export class ConfirmModal extends LitElement {
  @property({ type: String }) message = '';
  @property({ type: String }) confirmLabel = 'Confirm';

  static styles = css`
    :host {
      position: fixed;
      inset: 0;
      display: grid;
      place-items: center;
      background: rgba(15, 23, 42, 0.45);
      backdrop-filter: blur(4px);
      z-index: 110;
    }

    .modal {
      background: #fff;
      padding: 22px;
      border-radius: var(--radius-md);
      width: min(360px, 90vw);
      display: flex;
      flex-direction: column;
      gap: 14px;
      box-shadow: var(--shadow-md);
    }

    footer {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }

    button.primary {
      background: #ef4444;
      color: #fff;
      padding: 8px 14px;
      border-radius: var(--radius-sm);
    }

    button.secondary {
      background: transparent;
      color: var(--color-muted);
      padding: 8px 14px;
    }
  `;

  render() {
    return html`
      <div class="modal" role="alertdialog" aria-modal="true">
        <p>${this.message}</p>
        <footer>
          <button class="secondary" @click=${this.cancel}>Cancel</button>
          <button class="primary" @click=${this.confirm}>${this.confirmLabel}</button>
        </footer>
      </div>
    `;
  }

  private cancel() {
    this.dispatchEvent(new CustomEvent('cancel', { bubbles: true, composed: true }));
  }

  private confirm() {
    this.dispatchEvent(new CustomEvent('confirm', { bubbles: true, composed: true }));
  }
}
