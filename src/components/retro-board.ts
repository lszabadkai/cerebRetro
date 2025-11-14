import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { AppState, Column, Peer } from '@/types';

@customElement('retro-board')
export class RetroBoard extends LitElement {
  @property({ type: Array }) columns: Column[] = [];
  @property({ type: Object }) state!: AppState;
  @property({ type: Object }) localPeer: Peer | null = null;

  static styles = css`
    :host {
      display: block;
    }

    .board {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
    }

    @media (max-width: 640px) {
      .board {
        grid-template-columns: 1fr;
      }
    }
  `;

  render() {
    if (!this.state) {
      return html``;
    }

    const notes = Array.from(this.state.notes.values());

    return html`
      <div class="board">
        ${this.columns.map(column => {
          const columnNotes = notes
            .filter(note => note.column === column.id)
            .sort((a, b) => b.votes - a.votes || a.createdAt - b.createdAt);
          return html`
            <board-column
              .column=${column}
              .notes=${columnNotes}
              .revealed=${this.state.revealed}
              .localPeer=${this.localPeer}
              @add-note=${this.forward}
              @update-note=${this.forward}
              @delete-note=${this.forward}
              @vote-note=${this.forward}
              @typing=${this.forward}
            ></board-column>
          `;
        })}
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
