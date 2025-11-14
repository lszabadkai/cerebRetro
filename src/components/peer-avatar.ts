import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { Peer } from '@/types';

@customElement('peer-avatar')
export class PeerAvatar extends LitElement {
  @property({ type: Object }) peer!: Peer;
  @property({ type: Boolean }) isLocal = false;

  static styles = css`
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }

    .avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-weight: 600;
      color: #fff;
      background: var(--color-primary);
      border: 2px solid rgba(255, 255, 255, 0.85);
    }

    .avatar.local {
      box-shadow: 0 0 0 2px var(--color-primary);
    }

    .typing {
      position: absolute;
      bottom: -6px;
      width: 8px;
      height: 8px;
      border-radius: 999px;
      background: #22d3ee;
      box-shadow: 0 0 0 2px var(--color-surface);
    }
  `;

  render() {
    if (!this.peer) {
      return html``;
    }

    const initials = this.peer.name
      .split(' ')
      .map(part => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    return html`
      <div
        class="avatar ${this.isLocal ? 'local' : ''}"
        style="background:${this.peer.color}"
        title="${this.peer.name}"
      >
        ${initials}
      </div>
      ${this.peer.isTyping ? html`<span class="typing"></span>` : ''}
    `;
  }
}
