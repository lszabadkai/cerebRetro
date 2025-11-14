import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { Peer } from '@/types';

@customElement('settings-modal')
export class SettingsModal extends LitElement {
  @property({ type: Object }) peer: Peer | null = null;
  @property({ type: Boolean }) soundEnabled = true;
  @state() private name = '';
  @state() private color = '#667eea';
  @state() private sound = true;

  static styles = css`
    :host {
      position: fixed;
      inset: 0;
      display: grid;
      place-items: center;
      background: rgba(15, 23, 42, 0.48);
      backdrop-filter: blur(6px);
      z-index: 100;
    }

    .modal {
      background: #fff;
      padding: 24px;
      border-radius: var(--radius-md);
      width: min(420px, 90vw);
      display: flex;
      flex-direction: column;
      gap: 16px;
      box-shadow: var(--shadow-md);
    }

    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    label {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-weight: 600;
    }

    input[type='text'] {
      padding: 10px;
      border-radius: var(--radius-sm);
      border: 1px solid rgba(15, 23, 42, 0.12);
      font: inherit;
    }

    input[type='color'] {
      width: 56px;
      height: 32px;
      border-radius: var(--radius-sm);
      border: none;
      padding: 0;
      background: none;
    }

    .toggle {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .toggle span {
      font-weight: 600;
    }

    .toggle input {
      width: 40px;
      height: 20px;
    }

    footer {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
    }

    button.primary {
      background: var(--color-primary);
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

  connectedCallback(): void {
    super.connectedCallback();
    this.syncFromInputs();
  }

  updated(changed: Map<string, unknown>): void {
    if (changed.has('peer') || changed.has('soundEnabled')) {
      this.syncFromInputs();
    }
  }

  render() {
    return html`
      <div class="modal" role="dialog" aria-modal="true">
        <header>
          <h2>Settings</h2>
          <button class="secondary" @click=${this.close}>Close</button>
        </header>
        <form @submit=${this.save}>
          <label>
            Display name
            <input type="text" .value=${this.name} maxlength="32" @input=${this.onName} />
          </label>
          <label>
            Note color
            <input type="color" .value=${this.color} @input=${this.onColor} />
          </label>
          <label class="toggle">
            <span>Sound effects</span>
            <input type="checkbox" .checked=${this.sound} @change=${this.onSound} />
          </label>
          <footer>
            <button type="button" class="secondary" @click=${this.close}>Cancel</button>
            <button type="submit" class="primary">Save</button>
          </footer>
        </form>
      </div>
    `;
  }

  private onName(event: Event) {
    this.name = (event.target as HTMLInputElement).value;
  }

  private onColor(event: Event) {
    this.color = (event.target as HTMLInputElement).value;
  }

  private onSound(event: Event) {
    this.sound = (event.target as HTMLInputElement).checked;
  }

  private save(event: Event) {
    event.preventDefault();
    this.dispatchEvent(new CustomEvent('change-name', { detail: this.name, bubbles: true, composed: true }));
    this.dispatchEvent(new CustomEvent('change-color', { detail: this.color, bubbles: true, composed: true }));
    this.dispatchEvent(
      new CustomEvent('change-sound', { detail: this.sound, bubbles: true, composed: true })
    );
    this.close();
  }

  private close() {
    this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
  }

  private syncFromInputs() {
    this.name = this.peer?.name ?? '';
    this.color = this.peer?.color ?? '#667eea';
    this.sound = this.soundEnabled;
  }
}
