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
      background: rgba(255, 255, 255, 0.18);
      backdrop-filter: blur(20px);
      border-bottom: 1px solid var(--color-border);
    }

    header {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px 24px;
      display: flex;
      align-items: center;
      gap: 24px;
      flex-wrap: wrap;
    }

    .title {
      display: flex;
      flex-direction: column;
      gap: 4px;
      color: #fff;
    }

    .title h1 {
      font-size: 1.6rem;
      font-weight: 700;
    }

    .title span {
      font-size: 0.9rem;
      opacity: 0.75;
    }

    .actions {
      margin-left: auto;
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    button.primary {
      background: var(--color-primary);
      color: #fff;
      padding: 10px 16px;
      border-radius: var(--radius-sm);
      transition: transform var(--transition-fast), box-shadow var(--transition-fast);
      box-shadow: var(--shadow-sm);
    }

    button.primary:hover {
      transform: translateY(-1px);
      box-shadow: var(--shadow-md);
    }

    button.ghost {
      background: rgba(255, 255, 255, 0.12);
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.2);
      padding: 10px 14px;
      border-radius: var(--radius-sm);
      transition: background var(--transition-fast);
    }

    button.ghost:hover {
      background: rgba(255, 255, 255, 0.2);
    }

    .export {
      position: relative;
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
      background: rgba(255, 255, 255, 0.22);
    }

    .dropdown {
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      background: #fff;
      color: var(--color-text);
      border-radius: var(--radius-sm);
      box-shadow: var(--shadow-md);
      min-width: 160px;
      padding: 8px 0;
      z-index: 10;
    }

    .dropdown button {
      width: 100%;
      text-align: left;
      padding: 10px 16px;
      background: transparent;
      color: inherit;
    }

    .dropdown button:hover {
      background: rgba(102, 126, 234, 0.12);
    }

    peer-list {
      margin-left: 12px;
    }

    @media (max-width: 768px) {
      .actions {
        margin-left: 0;
        width: 100%;
        justify-content: flex-start;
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
