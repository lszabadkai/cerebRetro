import type { Peer } from '@/types';
import { stateManager } from '@/state/store';

export class PeerManager {
  private localPeer: Peer | null = null;

  setLocalPeer(peer: Peer) {
    this.localPeer = peer;
    stateManager.setLocalPeerId(peer.id);
    stateManager.addPeer(peer);
  }

  updatePeer(peer: Peer) {
    stateManager.updatePeer(peer.id, peer);
  }

  removePeer(peerId: string) {
    stateManager.removePeer(peerId);
  }

  getLocalPeer(): Peer | null {
    return this.localPeer;
  }
}
