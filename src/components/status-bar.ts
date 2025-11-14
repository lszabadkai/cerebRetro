import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { formatRelativeTime } from '@/utils/time';
import type { ConnectionStatus } from '@/types';

@customElement('status-bar')
export class StatusBar extends LitElement {
  @property({ type: String }) connectionStatus: ConnectionStatus = 'disconnected';
  @property({ type: Number }) peerCount = 1;
  @property({ type: Number }) lastSync = Date.now();

  static styles = css`
    :host {
      display: block;
      background: var(--color-surface);
      border-top: 1px solid var(--color-border);
      padding: 12px 24px;
      font-size: 0.9rem;
    }

    .bar {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
      justify-content: space-between;
    }

    .pill {
      padding: 6px 12px;
      border-radius: 999px;
      background: var(--color-surface-subtle);
      border: 1px solid var(--color-border);
      color: var(--color-muted);
    }
  `;

  render() {
    return html`
      <div class="bar">
        <span class="pill">Status: ${this.connectionStatus}</span>
        <span class="pill">Peers: ${this.peerCount}</span>
        <span class="pill">Last sync: ${formatRelativeTime(this.lastSync)}</span>
      </div>
    `;
  }
}
