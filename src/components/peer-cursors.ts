import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { Peer } from '@/types';

interface CursorInfo {
  id: string;
  name: string;
  color: string;
  x: number;
  y: number;
}

@customElement('peer-cursors')
export class PeerCursors extends LitElement {
  @property({ type: Array }) peers: Peer[] = [];
  @property({ type: String }) localPeerId: string | null = null;

  static styles = css`
    :host {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 90;
    }

    .cursor {
      position: absolute;
      transform: translate(-50%, -50%);
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
      font-size: 0.75rem;
      color: #fff;
      font-weight: 600;
    }

    .cursor .label {
      padding: 4px 8px;
      border-radius: 6px;
      background: rgba(17, 24, 39, 0.85);
      box-shadow: var(--shadow-sm);
      white-space: nowrap;
    }

    .cursor svg {
      width: 18px;
      height: 18px;
      filter: drop-shadow(0 2px 3px rgba(15, 23, 42, 0.3));
    }
  `;

  render() {
    const cursors: CursorInfo[] = this.peers
      .filter(peer => peer.id !== this.localPeerId && peer.cursor)
      .map(peer => ({
        id: peer.id,
        name: peer.name,
        color: peer.color,
        x: peer.cursor!.x,
        y: peer.cursor!.y
      }));

    return html`${cursors.map(cursor => this.renderCursor(cursor))}`;
  }

  private renderCursor(cursor: CursorInfo) {
    return html`
      <div
        class="cursor"
        style="left: ${cursor.x * 100}vw; top: ${cursor.y * 100}vh;"
      >
        ${this.renderPointer(cursor.color)}
        <span class="label">${cursor.name}</span>
      </div>
    `;
  }

  private renderPointer(color: string) {
    return html`<svg viewBox="0 0 24 24" fill="${color}">
      <path
        d="M4 3.5v17.74c0 .37.4.6.7.41l4.64-2.79 2.34 3.49c.22.34.72.32.91-.04l1.6-3.07 3.88 2.19c.31.18.7-.06.7-.42V3.5a.5.5 0 0 0-.78-.4L4.22 8.08A.5.5 0 0 0 4 8.5Z"
      />
    </svg>`;
  }
}
