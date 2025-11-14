import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

@customElement('note-editor')
export class NoteEditor extends LitElement {
  @property({ type: String }) text = '';
  @state() private value = '';

  connectedCallback(): void {
    super.connectedCallback();
    this.value = this.text;
  }

  static styles = css`
    :host {
      display: block;
    }

    textarea {
      width: 100%;
      min-height: 90px;
      padding: 10px;
      border-radius: var(--radius-sm);
      border: 1px solid rgba(15, 23, 42, 0.12);
      resize: vertical;
      font: inherit;
    }

    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 8px;
    }

    button.save {
      background: var(--color-primary);
      color: #fff;
      padding: 8px 14px;
      border-radius: var(--radius-sm);
    }

    button.cancel {
      background: transparent;
      color: var(--color-muted);
      padding: 8px 14px;
    }
  `;

  render() {
    return html`
      <textarea .value=${this.value} @input=${this.onInput}></textarea>
      <div class="actions">
        <button class="cancel" @click=${this.cancel}>Cancel</button>
        <button class="save" @click=${this.save}>Save</button>
      </div>
    `;
  }

  private onInput(event: Event) {
    this.value = (event.target as HTMLTextAreaElement).value;
  }

  private cancel() {
    this.dispatchEvent(new CustomEvent('cancel', { bubbles: true, composed: true }));
  }

  private save() {
    this.dispatchEvent(
      new CustomEvent('save', {
        detail: { text: this.value.trim() },
        bubbles: true,
        composed: true
      })
    );
  }
}
