import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { Peer } from '@/types';

@customElement('peer-list')
export class PeerList extends LitElement {
  @property({ type: Array }) peers: Peer[] = [];
  @property({ type: Object }) localPeer: Peer | null = null;

  static styles = css`
    :host {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .avatars {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .badge {
      background: rgba(255, 255, 255, 0.22);
      color: #fff;
      padding: 6px 10px;
      border-radius: 999px;
      font-size: 0.8rem;
    }
  `;

  render() {
    const sorted = [...this.peers].sort((a, b) => a.joinedAt - b.joinedAt);

    return html`
      <div class="avatars">
        ${sorted.map(
          peer => html`<peer-avatar
            .peer=${peer}
            .isLocal=${this.localPeer?.id === peer.id}
          ></peer-avatar>`
        )}
      </div>
      <div class="badge">${sorted.length} online</div>
    `;
  }
}
