import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { Column, Note, Peer } from '@/types';

@customElement('board-column')
export class BoardColumn extends LitElement {
  @property({ type: Object }) column!: Column;
  @property({ type: Array }) notes: Note[] = [];
  @property({ type: Boolean }) revealed = false;
  @property({ type: Object }) localPeer: Peer | null = null;

  static styles = css`
    :host {
      display: block;
    }

    .column {
      background: rgba(255, 255, 255, 0.9);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-md);
      padding: 16px;
      min-height: 420px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 8px;
    }

    .title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
      color: var(--color-text);
    }

    .counter {
      background: rgba(15, 23, 42, 0.06);
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.8rem;
      color: var(--color-muted);
    }

    .notes {
      display: flex;
      flex-direction: column;
      gap: 12px;
      flex: 1;
    }
  `;

  render() {
    if (!this.column) {
      return html``;
    }

    return html`
      <div class="column" style="border-top: 6px solid ${this.column.color}">
        <header>
          <div class="title">
            <span>${this.column.emoji}</span>
            <span>${this.column.title}</span>
          </div>
          <span class="counter">${this.notes.length}</span>
        </header>
        <div class="notes">
          ${this.notes.map(
            note => html`<note-card
              .note=${note}
              .revealed=${this.revealed}
              .localPeer=${this.localPeer}
              @update-note=${this.forward}
              @delete-note=${this.forward}
              @vote-note=${this.forward}
            ></note-card>`
          )}
          <add-note
            .column=${this.column}
            .localPeer=${this.localPeer}
            @add-note=${this.forward}
            @typing=${this.forward}
          ></add-note>
        </div>
      </div>
    `;
  }

  private forward(event: Event) {
    event.stopPropagation();
    this.dispatchEvent(
      new CustomEvent((event as CustomEvent).type, {
        detail: (event as CustomEvent).detail,
        bubbles: true,
        composed: true
      })
    );
  }
}
