import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { Note, Peer } from '@/types';

@customElement('note-card')
export class NoteCard extends LitElement {
  @property({ type: Object }) note!: Note;
  @property({ type: Boolean }) revealed = false;
  @property({ type: Object }) localPeer: Peer | null = null;

  @state() private editing = false;
  @state() private dragging = false;

  static styles = css`
    :host {
      display: block;
    }

    .card {
      background: var(--color-surface);
      border-radius: var(--radius-md);
      padding: 14px 14px 14px 18px;
      border: 1px solid var(--color-border);
      display: flex;
      flex-direction: column;
      gap: 12px;
      position: relative;
      transition: border-color var(--transition-medium), transform var(--transition-medium);
    }

    .card:hover {
      border-color: var(--color-primary);
      transform: translateY(-2px);
    }

    .card.dragging {
      opacity: 0.6;
      transform: scale(0.98);
    }

    .card .text.obscured {
      filter: blur(6px);
      opacity: 0.3;
      user-select: none;
    }

    .meta {
      display: flex;
      justify-content: space-between;
      color: var(--color-muted);
      font-size: 0.8rem;
    }

    .actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .icon-btn {
      background: var(--color-surface-subtle);
      border-radius: var(--radius-sm);
      padding: 6px 10px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 1px solid transparent;
      transition: border-color var(--transition-fast), background var(--transition-fast);
    }

    .icon-btn.voted {
      border-color: var(--color-primary);
      color: var(--color-primary);
      font-weight: 600;
    }

    .delete {
      margin-left: auto;
      background: transparent;
      color: #dc2626;
    }

    .author {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .dot {
      width: 10px;
      height: 10px;
      border-radius: 999px;
      background: var(--color-primary);
    }
  `;

  render() {
    if (!this.note) {
      return html``;
    }

    const hasVoted = this.localPeer ? this.note.votedBy.has(this.localPeer.id) : false;
    const isAuthor = this.localPeer?.id === this.note.authorId;
    const revealNote = this.revealed || this.note.revealed || isAuthor;

    return html`
      <article
        class="card ${this.dragging ? 'dragging' : ''}"
        style="border-left: 4px solid ${this.note.color ?? '#93c5fd'}"
        draggable="true"
        @dragstart=${this.onDragStart}
        @dragend=${this.onDragEnd}
      >
        ${this.editing
          ? html`<note-editor
              .text=${this.note.text}
              @save=${this.save}
              @cancel=${this.cancel}
            ></note-editor>`
          : html`<div class="text ${revealNote ? '' : 'obscured'}">
              ${revealNote ? this.note.text : 'Hidden until reveal'}
            </div>`}
        <div class="actions">
          <button
            class="icon-btn ${hasVoted ? 'voted' : ''}"
            ?disabled=${hasVoted}
            @click=${this.vote}
          >
            👍 ${this.note.votes}
          </button>
          ${isAuthor
            ? html`<button class="icon-btn" @click=${this.edit}>✏️ Edit</button>`
            : ''}
          ${isAuthor
            ? html`<button class="delete" @click=${this.delete}>🗑️</button>`
            : ''}
        </div>
        <div class="meta">
          <span class="author">
            <span class="dot" style="background:${this.note.color ?? '#667eea'}"></span>
            ${this.note.authorId}
          </span>
          <span>${new Date(this.note.createdAt).toLocaleTimeString()}</span>
        </div>
      </article>
    `;
  }

  private vote() {
    this.dispatchEvent(
      new CustomEvent('vote-note', {
        detail: { id: this.note.id },
        bubbles: true,
        composed: true
      })
    );
  }

  private edit() {
    this.editing = true;
  }

  private cancel() {
    this.editing = false;
  }

  private delete() {
    this.dispatchEvent(
      new CustomEvent('delete-note', {
        detail: { id: this.note.id },
        bubbles: true,
        composed: true
      })
    );
  }

  private save(event: CustomEvent<{ text: string }>) {
    this.editing = false;
    this.dispatchEvent(
      new CustomEvent('update-note', {
        detail: { id: this.note.id, updates: { text: event.detail.text } },
        bubbles: true,
        composed: true
      })
    );
  }

  private onDragStart(event: DragEvent) {
    if (!this.note) {
      return;
    }
    event.dataTransfer?.setData(
      'application/json',
      JSON.stringify({ id: this.note.id, column: this.note.column })
    );
    event.dataTransfer?.setData('text/plain', this.note.id);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
    }
    this.dragging = true;
  }

  private onDragEnd() {
    this.dragging = false;
  }
}
