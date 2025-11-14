import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { Column, Note, Peer } from '@/types';
import { createId } from '@/utils/uuid';
import { debounce } from '@/utils/debounce';

@customElement('add-note')
export class AddNote extends LitElement {
  @property({ type: Object }) column!: Column;
  @property({ type: Object }) localPeer: Peer | null = null;

  @state() private value = '';
  private stopTyping = debounce(() => this.emitTyping(false), 600);

  static styles = css`
    :host {
      display: block;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 8px;
      background: var(--color-surface-subtle);
      padding: 12px;
      border-radius: var(--radius-sm);
      border: 1px dashed var(--color-border);
    }

    textarea {
      width: 100%;
      min-height: 80px;
      resize: vertical;
      border-radius: var(--radius-sm);
      border: 1px solid var(--color-border);
      padding: 10px;
      font: inherit;
      background: var(--color-surface);
    }

    textarea:focus {
      outline: 2px solid var(--color-primary);
      outline-offset: 2px;
    }

    button {
      align-self: flex-end;
      background: var(--color-primary);
      color: #fff;
      padding: 8px 14px;
      border-radius: var(--radius-sm);
    }
  `;

  render() {
    return html`
      <form @submit=${this.submit}>
        <textarea
          .value=${this.value}
          placeholder="Add a note..."
          @input=${this.onInput}
          @focus=${() => this.emitTyping(true)}
          @blur=${() => this.emitTyping(false)}
        ></textarea>
        <button type="submit">Add</button>
      </form>
    `;
  }

  private onInput(event: Event) {
    this.value = (event.target as HTMLTextAreaElement).value;
    this.emitTyping(true);
    this.stopTyping();
  }

  private submit(event: Event) {
    event.preventDefault();
    const text = this.value.trim();
    if (!text || !this.column) {
      return;
    }

    const note: Note = {
      id: createId(12),
      column: this.column.id,
      text,
      votes: 0,
      votedBy: new Set(),
      revealed: false,
      createdAt: Date.now(),
      authorId: this.localPeer?.id ?? 'anon',
      order: Date.now(),
      color: this.localPeer?.color
    };

    this.dispatchEvent(
      new CustomEvent('add-note', {
        detail: { note },
        bubbles: true,
        composed: true
      })
    );

    this.value = '';
    this.emitTyping(false);
  }

  private emitTyping(isTyping: boolean) {
    const columnId = this.column?.id ?? null;
    this.dispatchEvent(
      new CustomEvent('typing', {
        detail: { isTyping, column: isTyping ? columnId : null },
        bubbles: true,
        composed: true
      })
    );
  }
}
