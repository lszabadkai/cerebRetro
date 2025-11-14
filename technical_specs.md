# RetroBoard Technical Architecture Document

## Document Information
**Version:** 1.0  
**Last Updated:** [Current Date]  
**Target Audience:** Engineering Team

---

## 1. Core Technology Stack

### Frontend
- **Framework:** React 18 with TypeScript (strict mode)
- **Build Tool:** Vite (powered by esbuild)
- **Styling:** Tailwind CSS
- **Package Manager:** pnpm

### P2P Infrastructure
- **WebRTC Library:** PeerJS (abstracts WebRTC complexity)
- **CRDT Library:** Yjs (conflict-free state management)
- **P2P Sync:** y-webrtc (Yjs WebRTC provider)
- **Signaling:** Public PeerJS Cloud (0.peerjs.com) + fallbacks

### Hosting
- **Platform:** GitHub Pages (gh-pages branch)
- **CI/CD:** GitHub Actions (automatic deployment)
- **CDN:** GitHub's Fastly CDN (automatic)

---

## 2. Key Technical Decisions

### Why GitHub Pages?
- **100% free** with unlimited bandwidth
- Built-in CI/CD via GitHub Actions
- Global CDN with HTTPS by default
- Zero configuration needed
- No backend infrastructure to manage

### Why Vite + esbuild?
- **10-100x faster** than Webpack
- Native ESM in development (instant HMR)
- Optimized production builds (~450KB total, ~120KB gzipped)
- Perfect for static site deployment

### Why Yjs?
- True CRDT (automatic conflict resolution)
- Native WebRTC support via y-webrtc
- Efficient binary protocol (~80 bytes per card update)
- Proven in production (Figma-like performance)

### Why PeerJS?
- Abstracts WebRTC complexity (100+ lines → 10 lines)
- Built-in signaling via public servers
- Automatic ICE/STUN handling
- Free public infrastructure

---

## 3. Architecture Overview

```
┌─────────────────────────────────────────┐
│         Browser (Client Only)           │
│  ┌────────────────────────────────┐    │
│  │   React UI Layer               │    │
│  └────────┬───────────────────────┘    │
│  ┌────────▼───────────────────────┐    │
│  │   Yjs CRDT (Shared State)      │    │
│  └────────┬───────────────────────┘    │
│  ┌────────▼───────────────────────┐    │
│  │   PeerJS (WebRTC P2P)          │    │
│  └────────┬───────────────────────┘    │
└───────────┼─────────────────────────────┘
            │
            ▼
  ┌─────────────────────┐
  │ Public STUN Servers │ (NAT traversal)
  │ Public Signaling    │ (peer discovery only)
  └─────────────────────┘
            │
            ▼
  ┌─────────────────────┐
  │   GitHub Pages      │ (static assets)
  │   /dist/            │
  └─────────────────────┘
```

---

## 4. Data Flow

### Board Creation
1. User visits GitHub Pages site
2. Clicks "Create Board" → generates board in browser memory
3. PeerJS creates peer ID → generates shareable URL
4. Board state stored in Yjs document (RAM only)
5. Host stores state in localStorage (24hr expiry)

### Peer Joining
1. User opens shared URL → extracts peer ID from hash
2. Connects to signaling server → discovers host peer
3. Establishes WebRTC connection → direct P2P to host
4. Receives Yjs state snapshot → syncs board state
5. Joins mesh network → connects to all other peers

### Real-time Collaboration
1. User adds card → Yjs generates delta (~80 bytes)
2. Delta broadcast via WebRTC → all connected peers
3. Peers apply delta via CRDT → automatic merge
4. React re-renders → UI updates

---

## 5. State Management

### Three-Layer State Model
```
Local UI State (Zustand)
  ↓ ephemeral (modals, forms)
Shared State (Yjs)
  ↓ synced P2P (cards, votes, users)
Persistent State (localStorage)
  ↓ host only, 24hr expiry
```

### Yjs Document Structure
- **Y.Array('columns')** → column configuration
- **Y.Array('cards')** → all cards
- **Y.Map('settings')** → board settings (voting, locks)
- **Awareness API** → user presence (cursor, typing)

---

## 6. Build & Deployment

### Build Pipeline
```
git push main
  ↓
GitHub Actions triggers
  ↓
1. Install dependencies (pnpm install)
2. TypeScript check (tsc --noEmit)
3. Lint (eslint)
4. Build (vite build)
  ↓
Deploy dist/ to gh-pages branch
  ↓
GitHub Pages CDN serves static assets
  ↓
Live in 2-5 minutes
```

### Bundle Optimization
- **Code splitting:** React (~140KB), P2P libs (~180KB), App (~50KB)
- **Lazy loading:** Route chunks, export modal
- **Tree shaking:** Remove unused code
- **Minification:** esbuild (fastest)
- **Total:** ~450KB raw → ~120KB gzipped

### Caching Strategy
- **index.html:** `no-cache` (always fresh)
- **JS/CSS assets:** `immutable, max-age=1year` (content hash in filename)
- **SPA routing:** 404.html fallback (GitHub Pages limitation)

---

## 7. Network Architecture

### Mesh Topology
- Full mesh: every peer connects to every other peer
- Connections: (N × (N-1)) / 2
- Optimal: 5-15 users (10-105 connections)
- Max: 20 users (190 connections, browser limit ~256)

### Connection Success
- **STUN (direct P2P):** 85% success rate
- **No TURN in MVP:** 10-15% may fail to connect
- **Fallback:** Show error, suggest retry on different network

### Bandwidth
- Card update: ~80 bytes
- 10 users actively typing: ~2-3 KB/sec per peer
- Acceptable on 3G/4G

---

## 8. Security & Privacy

### Zero-Data Architecture
- **No backend database** → cannot store data
- **No API servers** → cannot intercept data
- **P2P WebRTC** → encrypted via DTLS
- **Ephemeral signaling** → only for peer discovery

### Privacy Guarantees
- Board content never touches our servers
- Peer IDs visible to signaling (required for P2P)
- IP addresses visible between peers (WebRTC limitation)
- No tracking, no analytics, no cookies

### XSS Prevention
- All user input sanitized
- No `dangerouslySetInnerHTML` without DOMPurify
- CSP headers via GitHub Pages

---

## 9. Browser Support

### Tier 1 (Full Support)
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Requirements
- WebRTC RTCDataChannel support
- ES2020 features
- LocalStorage API
- WebAssembly (for Yjs)

### Unsupported
- IE 11 (no WebRTC)
- Safari < 14 (limited WebRTC)
- Mobile browsers < 2 years old

---

## 10. Performance Targets

| Metric | Target | Method |
|--------|--------|--------|
| First Contentful Paint | < 1.5s | Code splitting, CDN |
| Time to Interactive | < 3s | Lazy loading |
| Bundle Size | < 150KB (gzipped) | Tree shaking, minification |
| P2P Connection | < 5s | Parallel connections |
| State Sync | < 1s (50 cards) | Yjs delta sync |
| Card Update Latency | < 500ms | WebRTC direct |

---

## 11. Limitations & Trade-offs

### Accepted Limitations
- **No persistent storage** → boards disappear when all users leave
- **No TURN servers** → 10-15% may fail to connect behind strict firewalls
- **20 user limit** → mesh network doesn't scale beyond this
- **No offline mode** → requires active internet connection

### Why These Trade-offs?
- Maintains zero-infrastructure architecture
- Keeps costs at $0/month
- Simplifies implementation (MVP in 6-8 weeks)
- Aligns with privacy-first philosophy

---

## 12. Future Considerations

### Post-MVP
- Optional TURN servers for guaranteed connectivity
- Host transfer protocol for resilience
- Board import/export (JSON format)
- Mobile app (React Native, same P2P core)

### Not Planned
- User authentication (conflicts with privacy goals)
- Server-side storage (conflicts with architecture)
- Large meetings (>30 users, requires different architecture)

---

**Total Development Time:** 6-8 weeks  
**Monthly Operational Cost:** $0 (GitHub Pages free tier)  
**Scalability:** 100+ concurrent boards supported