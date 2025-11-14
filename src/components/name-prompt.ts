import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

@customElement('name-prompt')
export class NamePrompt extends LitElement {
  @property({ type: String }) initialName = '';
  @property({ type: String }) initialColor = '#2563eb';

  @state() private name = '';
  @state() private color = '#2563eb';

  static styles = css`
    :host {
      position: fixed;
      inset: 0;
      display: grid;
      place-items: center;
      background: rgba(15, 23, 42, 0.3);
      backdrop-filter: blur(6px);
      z-index: 120;
      padding: 16px;
    }

    .modal {
      width: min(360px, 100%);
      background: var(--color-surface);
      border-radius: var(--radius-md);
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      border: 1px solid var(--color-border);
      box-shadow: var(--shadow-sm);
    }

    h2 {
      margin: 0;
      font-size: 1.4rem;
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
      border: 1px solid var(--color-border);
      font: inherit;
    }

    input[type='text']:focus {
      outline: 2px solid var(--color-primary);
      outline-offset: 2px;
    }

    input[type='color'] {
      width: 64px;
      height: 36px;
      border: none;
      padding: 0;
      background: transparent;
      cursor: pointer;
    }

    button {
      align-self: flex-end;
      background: var(--color-primary);
      color: #fff;
      padding: 10px 16px;
      border-radius: var(--radius-sm);
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    this.name = this.initialName;
    this.color = this.initialColor;
  }

  updated(changed: Map<string, unknown>): void {
    if (changed.has('initialName')) {
      this.name = this.initialName;
    }
    if (changed.has('initialColor')) {
      this.color = this.initialColor;
    }
  }

  render() {
    return html`
      <div class="modal" role="dialog" aria-modal="true">
        <h2>Choose a display name</h2>
        <form @submit=${this.onSubmit}>
          <label>
            Display name
            <input
              type="text"
              .value=${this.name}
              maxlength="32"
              autofocus
              required
              @input=${(event: Event) => (this.name = (event.target as HTMLInputElement).value)}
            />
          </label>
          <label>
            Accent colour
            <input
              type="color"
              .value=${this.color}
              @input=${(event: Event) => (this.color = (event.target as HTMLInputElement).value)}
            />
          </label>
          <button type="submit">Save</button>
        </form>
      </div>
    `;
  }

  private onSubmit(event: Event) {
    event.preventDefault();
    const name = this.name.trim();
    if (!name) {
      return;
    }

    this.dispatchEvent(
      new CustomEvent('submit-profile', {
        detail: { name, color: this.color },
        bubbles: true,
        composed: true
      })
    );
  }
}
