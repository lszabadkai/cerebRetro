import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { Peer } from '@/types';

@customElement('app-header')
export class AppHeader extends LitElement {
  @property({ type: String }) roomId = '';
  @property({ type: Object }) peer: Peer | null = null;
  @property({ type: Number }) peerCount = 1;
  @property({ type: Boolean }) revealed = false;
  @property({ type: Array }) peers: Peer[] = [];

  static styles = css`
    :host {
      display: block;
      background: var(--color-surface);
      border-bottom: 1px solid var(--color-border);
      box-shadow: 0 1px 0 rgba(15, 23, 42, 0.04);
    }

    header {
      max-width: 1200px;
      margin: 0 auto;
      padding: 18px 24px;
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }

    .title {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .title h1 {
      font-size: 1.5rem;
      font-weight: 700;
    }

    .title span {
      font-size: 0.9rem;
      color: var(--color-muted);
    }

    .actions {
      margin-left: auto;
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    button.primary {
      background: var(--color-primary);
      color: #fff;
      padding: 10px 16px;
      border-radius: var(--radius-sm);
      transition: box-shadow var(--transition-fast), transform var(--transition-fast);
    }

    button.primary:hover {
      box-shadow: var(--shadow-sm);
      transform: translateY(-1px);
    }

    button.ghost {
      background: var(--color-surface-subtle);
      color: var(--color-text);
      border: 1px solid var(--color-border);
      padding: 9px 14px;
      border-radius: var(--radius-sm);
      transition: background var(--transition-fast);
    }

    button.ghost:hover {
      background: #e5e7eb;
    }

    details {
      position: relative;
    }

    details > summary {
      list-style: none;
      cursor: pointer;
    }

    details > summary::-webkit-details-marker {
      display: none;
    }

    details[open] > summary {
      background: #e5e7eb;
    }

    .dropdown {
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      background: var(--color-surface);
      color: var(--color-text);
      border-radius: var(--radius-sm);
      box-shadow: var(--shadow-sm);
      min-width: 160px;
      padding: 8px 0;
      z-index: 10;
      border: 1px solid var(--color-border);
    }

    .dropdown button {
      width: 100%;
      text-align: left;
      padding: 10px 16px;
      background: transparent;
      color: inherit;
    }

    .dropdown button:hover {
      background: var(--color-surface-subtle);
    }

    peer-list {
      margin-left: 12px;
    }

    @media (max-width: 768px) {
      .actions {
        margin-left: 0;
        width: 100%;
      }
    }
  `;

  render() {
    return html`
      <header>
        <div class="title">
          <h1>Retro Board</h1>
          <span>${this.roomId}</span>
        </div>
        <peer-list .peers=${this.peers} .localPeer=${this.peer}></peer-list>
        <div class="actions">
          <button class="ghost" @click=${this.copyLink}>🔗 Share</button>
          <details class="export">
            <summary class="ghost">💾 Export</summary>
            <div class="dropdown">
              <button @click=${() => this.export('json')}>Export JSON</button>
              <button @click=${() => this.export('markdown')}>Export Markdown</button>
              <button @click=${() => this.export('csv')}>Export CSV</button>
            </div>
          </details>
          <button class="ghost" @click=${this.openSettings}>⚙️ Settings</button>
          <button class="ghost" @click=${this.openClear}>🗑️ Clear</button>
          <button class="primary" @click=${this.toggleReveal}>
            ${this.revealed ? '🙈 Hide All' : '👁️ Reveal All'}
          </button>
        </div>
      </header>
    `;
  }

  private toggleReveal() {
    this.dispatchEvent(new CustomEvent('toggle-reveal', { bubbles: true, composed: true }));
  }

  private copyLink() {
    this.dispatchEvent(new CustomEvent('copy-link', { bubbles: true, composed: true }));
  }

  private export(format: 'json' | 'markdown' | 'csv') {
    const details = this.shadowRoot?.querySelector('details');
    if (details) {
      (details as HTMLDetailsElement).open = false;
    }
    this.dispatchEvent(
      new CustomEvent('export-board', {
        detail: { format },
        bubbles: true,
        composed: true
      })
    );
  }

  private openSettings() {
    this.dispatchEvent(new CustomEvent('open-settings', { bubbles: true, composed: true }));
  }

  private openClear() {
    this.dispatchEvent(new CustomEvent('open-clear', { bubbles: true, composed: true }));
  }
}
