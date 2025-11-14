import { LitElement, html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { Column, Note, Peer } from '@/types';

@customElement('board-column')
export class BoardColumn extends LitElement {
  @property({ type: Object }) column!: Column;
  @property({ type: Array }) notes: Note[] = [];
  @property({ type: Boolean }) revealed = false;
  @property({ type: Object }) localPeer: Peer | null = null;
  @property({ type: Array }) typingPeers: Peer[] = [];
  @state() private isDragOver = false;

  static styles = css`
    :host {
      display: block;
    }

    .column {
      background: var(--color-surface);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-sm);
      padding: 16px;
      min-height: 420px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      border: 1px solid var(--color-border);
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
      background: var(--color-surface-subtle);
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

    .notes.drag-over {
      border-radius: var(--radius-sm);
      outline: 2px dashed var(--color-primary);
      outline-offset: 6px;
      padding: 8px;
      margin: -8px;
    }

    .typing-indicator {
      font-size: 0.75rem;
      color: var(--color-muted);
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 8px;
      border-radius: var(--radius-sm);
      background: var(--color-surface-subtle);
      border: 1px solid var(--color-border);
      max-width: 100%;
      word-break: break-word;
    }
  `;

  render() {
    if (!this.column) {
      return nothing;
    }

    const typingMessage = this.getTypingMessage();

    return html`
      <div class="column" style="border-top: 6px solid ${this.column.color}">
        <header>
          <div class="title">
            <span>${this.column.emoji}</span>
            <span>${this.column.title}</span>
          </div>
          <span class="counter">${this.notes.length}</span>
        </header>
        <div
          class="notes ${this.isDragOver ? 'drag-over' : ''}"
          @dragover=${this.onDragOver}
          @dragleave=${this.onDragLeave}
          @drop=${this.onDrop}
          @dragenter=${this.onDragEnter}
        >
          ${typingMessage
            ? html`<div class="typing-indicator">${typingMessage}</div>`
            : nothing}
          ${this.notes.map(
            note => html`<note-card
              data-note-id=${note.id}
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

  private onDragEnter(event: DragEvent) {
    if (!this.isNoteDrag(event)) {
      return;
    }
    this.isDragOver = true;
  }

  private onDragOver(event: DragEvent) {
    if (!this.isNoteDrag(event)) {
      return;
    }
    event.preventDefault();
    event.dataTransfer!.dropEffect = 'move';
  }

  private onDragLeave(event: DragEvent) {
    if (!this.isNoteDrag(event)) {
      return;
    }

    const related = event.relatedTarget as HTMLElement | null;
    if (related && this.renderRoot.contains(related)) {
      return;
    }
    this.isDragOver = false;
  }

  private onDrop(event: DragEvent) {
    if (!this.isNoteDrag(event)) {
      return;
    }
    event.preventDefault();
    this.isDragOver = false;

    const payload = this.parseDragPayload(event.dataTransfer);
    if (!payload?.id) {
      return;
    }

    const beforeId = this.resolveBeforeId(event, payload.id);

    this.dispatchEvent(
      new CustomEvent('move-note', {
        detail: {
          id: payload.id,
          toColumn: this.column.id,
          beforeId
        },
        bubbles: true,
        composed: true
      })
    );
  }

  private isNoteDrag(event: DragEvent): boolean {
    return Boolean(event.dataTransfer?.types.includes('application/json') || event.dataTransfer?.types.includes('text/plain'));
  }

  private parseDragPayload(dataTransfer: DataTransfer | null): { id: string } | null {
    if (!dataTransfer) {
      return null;
    }

    const json = dataTransfer.getData('application/json');
    if (json) {
      try {
        const parsed = JSON.parse(json) as { id?: string };
        if (parsed.id) {
          return { id: parsed.id };
        }
      } catch (error) {
        console.warn('Failed to parse drag payload', error);
      }
    }

    const plain = dataTransfer.getData('text/plain');
    if (plain) {
      return { id: plain };
    }

    return null;
  }

  private resolveBeforeId(event: DragEvent, draggedId: string): string | null {
    const cards = Array.from(this.renderRoot.querySelectorAll<HTMLElement>('note-card[data-note-id]'));
    const y = event.clientY;

    for (const card of cards) {
      const id = card.getAttribute('data-note-id');
      if (!id || id === draggedId) {
        continue;
      }
      const rect = card.getBoundingClientRect();
      const midpoint = rect.top + rect.height / 2;
      if (y < midpoint) {
        return id;
      }
    }

    return null;
  }

  private getTypingMessage(): string {
    if (!this.typingPeers || this.typingPeers.length === 0) {
      return '';
    }

    const names = this.typingPeers.map(peer => peer.name.split(' ')[0]).filter(Boolean);
    if (names.length === 0) {
      return '';
    }

    if (names.length === 1) {
      return `${names[0]} is typing...`;
    }

    if (names.length === 2) {
      return `${names[0]} and ${names[1]} are typing...`;
    }

    const others = names.length - 2;
    return `${names[0]}, ${names[1]} and ${others} others are typing...`;
  }
}
