# PRD: P2P WebRTC Retro Board (Vite + esbuild + TypeScript + Lit)

## Product Overview
A serverless, peer-to-peer retrospective board tool using WebRTC. Built with TypeScript and Lit web components, using Vite (with esbuild) for development and bundling into optimized static files for GitHub Pages deployment.

## Core Requirements

### 1. Session Management
- Generate unique room ID on first load (e.g., `retro-abc123xyz`)
- Room ID stored in URL hash (`https://yoursite.com/#retro-abc123xyz`)
- Copy shareable link button with toast notification
- Anyone with link can join the session
- Room persists as long as at least one participant remains connected

### 2. P2P State Synchronization
**Technology:** Trystero library (WebRTC wrapper) with public STUN servers

**State Sync Strategy:**
- New peer joins → receives full state from any existing peer
- Any state change → broadcast to all connected peers
- Conflict resolution: Vector clock or timestamp-based (highest wins)
- LocalStorage backup: auto-save state on every change (namespaced by room ID)
- On page load: merge localStorage with peer state (prefer newer version)
- Handle network splits gracefully

**State Structure:**
```typescript
interface AppState {
  notes: Map<string, Note>;
  revealed: boolean;
  version: number;
  lastModified: number;
}
```

### 3. Retro Board Features

#### Columns (3)
1. **"😊 Went Well"** (green theme: `#10b981`)
2. **"🤔 To Improve"** (amber theme: `#f59e0b`)
3. **"🎯 Action Items"** (blue theme: `#3b82f6`)

#### Data Models

```typescript
type ColumnType = 'went-well' | 'to-improve' | 'actions';

interface Note {
  id: string;
  column: ColumnType;
  text: string;
  votes: number;
  votedBy: Set<string>; // peer IDs who voted
  revealed: boolean;
  createdAt: number;
  authorId: string; // peer ID hash (4 chars for color)
  color?: string;
}

interface Peer {
  id: string;
  name: string;
  color: string;
  joinedAt: number;
  isTyping?: boolean;
}

interface Column {
  id: ColumnType;
  title: string;
  emoji: string;
  color: string;
}
```

**Features per note:**
- Add note via textarea + button
- Click to edit (inline editing)
- Vote button with counter (can only vote once per note)
- Delete button (trash icon, only visible on hover)
- Show author color indicator (small dot)
- Drag-and-drop to reorder within column (optional stretch goal)

#### Global Controls
- **"👁️ Reveal All" / "🙈 Hide All"** toggle button
- **"🗑️ Clear Board"** button with confirmation modal
- **"💾 Export"** dropdown:
  - Export as JSON
  - Export as Markdown
  - Export as CSV
- **"⚙️ Settings"** modal:
  - Change display name
  - Choose note color
  - Toggle sound effects

#### Peer Presence
- Show list of connected peers (avatars with initials)
- Show typing indicators when someone is adding a note
- Live peer count badge "X people online"

### 4. UI/UX Requirements

#### Layout Structure
```
┌─────────────────────────────────────────┐
│ <app-header>                            │
│  - Logo + Title                         │
│  - Share link + Copy button             │
│  - <peer-list> (avatars)                │
│  - Control buttons                      │
└─────────────────────────────────────────┘
┌─────────────────────────────────────────┐
│ <retro-board>                           │
│ ┌─────────────┐ ┌─────────────┐        │
│ │<board-column>│ │<board-column>│       │
│ │ <note-card/> │ │ <note-card/> │       │
│ │ <note-card/> │ │ <note-card/> │       │
│ │ <add-note/>  │ │ <add-note/>  │       │
│ └─────────────┘ └─────────────┘        │
└─────────────────────────────────────────┘
┌─────────────────────────────────────────┐
│ <status-bar>                            │
│  - Connection status                    │
│  - Peer count                           │
│  - Last sync time                       │
└─────────────────────────────────────────┘
```

#### Design System
**Colors:**
- Primary: `#667eea` (purple)
- Secondary: `#764ba2` (dark purple)
- Success: `#10b981` (green)
- Warning: `#f59e0b` (amber)
- Info: `#3b82f6` (blue)
- Background: Gradient `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`

**Typography:**
- Font: System font stack (`-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, ...`)
- Sizes: 14px base, 16px body, 24px heading

**Components:**
- Buttons: Rounded corners (6px), hover states, active states
- Cards: White background, shadow, rounded corners (10px)
- Inputs: Border on focus, transition effects
- Modals: Backdrop blur, centered, smooth animations
- Toasts: Slide in from top-right, auto-dismiss after 3s

#### Responsive Breakpoints
- Mobile: < 640px (1 column)
- Tablet: 640px - 1024px (2 columns)
- Desktop: > 1024px (3 columns)

### 5. Technical Architecture

#### Project Structure
```
retro-board/
├── src/
│   ├── main.ts                      # Entry point, app initialization
│   ├── app-root.ts                  # Root Lit component
│   ├── types/
│   │   ├── index.ts                 # Type exports
│   │   ├── note.ts                  # Note-related types
│   │   ├── peer.ts                  # Peer-related types
│   │   ├── state.ts                 # State types
│   │   └── messages.ts              # P2P message types
│   ├── state/
│   │   ├── store.ts                 # Reactive state store (custom or @lit/context)
│   │   ├── sync.ts                  # P2P sync logic
│   │   └── persistence.ts           # LocalStorage operations
│   ├── p2p/
│   │   ├── room.ts                  # WebRTC room setup with Trystero
│   │   ├── peer-manager.ts          # Peer connection handling
│   │   ├── actions.ts               # P2P action definitions
│   │   └── protocol.ts              # Message protocol handlers
│   ├── components/
│   │   ├── app-header.ts            # Header component
│   │   ├── retro-board.ts           # Main board component
│   │   ├── board-column.ts          # Column component
│   │   ├── note-card.ts             # Note component
│   │   ├── note-editor.ts           # Inline note editor
│   │   ├── add-note.ts              # Add note form
│   │   ├── peer-list.ts             # Connected peers display
│   │   ├── peer-avatar.ts           # Single peer avatar
│   │   ├── share-dialog.ts          # Share link dialog
│   │   ├── settings-modal.ts        # Settings modal
│   │   ├── confirm-modal.ts         # Confirmation dialog
│   │   ├── toast-notification.ts    # Toast notification
│   │   ├── toast-container.ts       # Toast container
│   │   ├── status-bar.ts            # Footer status bar
│   │   └── index.ts                 # Component exports
│   ├── utils/
│   │   ├── uuid.ts                  # UUID generation
│   │   ├── colors.ts                # Color generation from peer ID
│   │   ├── export.ts                # Export to JSON/MD/CSV
│   │   ├── clipboard.ts             # Clipboard operations
│   │   ├── time.ts                  # Time formatting utilities
│   │   └── debounce.ts              # Debounce utility
│   ├── styles/
│   │   ├── theme.ts                 # CSS-in-JS theme tokens
│   │   ├── reset.css                # CSS reset
│   │   ├── variables.css            # CSS custom properties
│   │   └── global.css               # Global styles
│   ├── constants/
│   │   ├── config.ts                # App configuration
│   │   ├── columns.ts               # Column definitions
│   │   └── stun-servers.ts          # STUN server list
│   └── services/
│       ├── storage.service.ts       # LocalStorage abstraction
│       ├── export.service.ts        # Export functionality
│       └── notification.service.ts  # Toast notifications
├── public/
│   ├── index.html                   # HTML entry point
│   └── favicon.ico                  # Favicon
├── dist/                            # Build output (gitignored)
├── .github/
│   └── workflows/
│       └── deploy.yml               # GitHub Actions for auto-deploy
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .gitignore
└── README.md
```

#### Technology Stack

**Build Tools:**
- **Vite 5.x** - Dev server and build orchestrator
- **esbuild** - TypeScript transpilation and bundling (via Vite)
- **TypeScript 5.x** - Type safety

**Core Framework:**
- **Lit 3.x** - Web components library

**Dependencies:**
```json
{
  "dependencies": {
    "lit": "^3.1.0",
    "@lit/context": "^1.1.0",
    "trystero": "^0.19.3",
    "nanoid": "^5.0.0"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "typescript": "^5.3.0",
    "@types/node": "^20.0.0"
  }
}
```

### 6. Component Architecture (Lit)

#### Example Component Structure

```typescript
// src/components/note-card.ts
import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { Note } from '../types';

@customElement('note-card')
export class NoteCard extends LitElement {
  @property({ type: Object }) note!: Note;
  @property({ type: Boolean }) canEdit = false;
  @property({ type: Boolean }) canDelete = false;
  @property({ type: Boolean }) hasVoted = false;
  
  @state() private isEditing = false;

  static styles = css`
    :host {
      display: block;
    }
    
    .note {
      background: #fef08a;
      padding: 12px;
      border-radius: 5px;
      box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
      position: relative;
      cursor: pointer;
      transition: transform 0.2s;
    }
    
    .note:hover {
      transform: rotate(1deg) scale(1.02);
    }
    
    .note.hidden .note-text {
      filter: blur(5px);
      user-select: none;
    }
    
    .note-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 8px;
    }
    
    .vote-btn {
      background: #667eea;
      color: white;
      border: none;
      padding: 4px 12px;
      border-radius: 12px;
      cursor: pointer;
    }
    
    .vote-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `;

  render() {
    return html`
      <div class="note ${!this.note.revealed ? 'hidden' : ''}">
        ${this.isEditing ? this.renderEditor() : this.renderView()}
        
        <div class="note-footer">
          <button 
            class="vote-btn" 
            ?disabled=${this.hasVoted}
            @click=${this.handleVote}
          >
            👍 ${this.note.votes}
          </button>
          
          ${this.canDelete ? html`
            <button class="delete-btn" @click=${this.handleDelete}>
              🗑️
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }

  private renderView() {
    return html`
      <div 
        class="note-text" 
        @click=${() => this.canEdit && (this.isEditing = true)}
      >
        ${this.note.text}
      </div>
    `;
  }

  private renderEditor() {
    return html`
      <note-editor 
        .text=${this.note.text}
        @save=${this.handleSave}
        @cancel=${() => this.isEditing = false}
      ></note-editor>
    `;
  }

  private handleVote() {
    this.dispatchEvent(new CustomEvent('vote-note', {
      detail: { noteId: this.note.id },
      bubbles: true,
      composed: true
    }));
  }

  private handleDelete() {
    this.dispatchEvent(new CustomEvent('delete-note', {
      detail: { noteId: this.note.id },
      bubbles: true,
      composed: true
    }));
  }

  private handleSave(e: CustomEvent) {
    this.dispatchEvent(new CustomEvent('update-note', {
      detail: { noteId: this.note.id, text: e.detail.text },
      bubbles: true,
      composed: true
    }));
    this.isEditing = false;
  }
}
```

### 7. State Management with @lit/context

```typescript
// src/state/store.ts
import { createContext } from '@lit/context';
import { Note, Peer } from '../types';

export interface AppState {
  notes: Map<string, Note>;
  peers: Map<string, Peer>;
  localPeerId: string | null;
  revealed: boolean;
  version: number;
  lastModified: number;
  connectionStatus: 'disconnected' | 'connecting' | 'connected';
}

export const appStateContext = createContext<AppState>('app-state');

export class StateManager {
  private state: AppState = {
    notes: new Map(),
    peers: new Map(),
    localPeerId: null,
    revealed: false,
    version: 0,
    lastModified: Date.now(),
    connectionStatus: 'disconnected'
  };

  private listeners = new Set<(state: AppState) => void>();

  getState(): AppState {
    return this.state;
  }

  setState(updates: Partial<AppState>) {
    this.state = { ...this.state, ...updates };
    this.notify();
  }

  subscribe(listener: (state: AppState) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach(listener => listener(this.state));
  }

  // Actions
  addNote(note: Note) {
    const notes = new Map(this.state.notes);
    notes.set(note.id, note);
    this.setState({
      notes,
      version: this.state.version + 1,
      lastModified: Date.now()
    });
  }

  updateNote(id: string, updates: Partial<Note>) {
    const notes = new Map(this.state.notes);
    const note = notes.get(id);
    if (note) {
      notes.set(id, { ...note, ...updates });
      this.setState({
        notes,
        version: this.state.version + 1,
        lastModified: Date.now()
      });
    }
  }

  deleteNote(id: string) {
    const notes = new Map(this.state.notes);
    notes.delete(id);
    this.setState({
      notes,
      version: this.state.version + 1,
      lastModified: Date.now()
    });
  }

  voteNote(id: string, peerId: string) {
    const note = this.state.notes.get(id);
    if (note && !note.votedBy.has(peerId)) {
      const votedBy = new Set(note.votedBy);
      votedBy.add(peerId);
      this.updateNote(id, {
        votes: note.votes + 1,
        votedBy
      });
    }
  }

  toggleReveal() {
    this.setState({
      revealed: !this.state.revealed,
      version: this.state.version + 1
    });
  }

  clearBoard() {
    this.setState({
      notes: new Map(),
      version: this.state.version + 1,
      lastModified: Date.now()
    });
  }

  addPeer(peer: Peer) {
    const peers = new Map(this.state.peers);
    peers.set(peer.id, peer);
    this.setState({ peers });
  }

  removePeer(peerId: string) {
    const peers = new Map(this.state.peers);
    peers.delete(peerId);
    this.setState({ peers });
  }
}

export const stateManager = new StateManager();
```

### 8. P2P Implementation

```typescript
// src/types/messages.ts
export enum MessageType {
  FULL_STATE = 'full_state',
  ADD_NOTE = 'add_note',
  UPDATE_NOTE = 'update_note',
  DELETE_NOTE = 'delete_note',
  VOTE_NOTE = 'vote_note',
  TOGGLE_REVEAL = 'toggle_reveal',
  CLEAR_BOARD = 'clear_board',
  PEER_INFO = 'peer_info',
  TYPING = 'typing'
}

export interface Message<T = any> {
  type: MessageType;
  version: number;
  timestamp: number;
  peerId: string;
  payload: T;
}

// src/p2p/room.ts
import { joinRoom, Room } from 'trystero';
import { Message, MessageType } from '../types/messages';
import { AppState } from '../state/store';

export class P2PRoom {
  private room: Room | null = null;
  private roomId: string;
  private peerId: string;
  private onStateReceived: ((state: AppState, peerId: string) => void) | null = null;
  private onMessageReceived: ((message: Message, peerId: string) => void) | null = null;
  private onPeerJoined: ((peerId: string) => void) | null = null;
  private onPeerLeft: ((peerId: string) => void) | null = null;

  constructor(roomId: string, peerId: string) {
    this.roomId = roomId;
    this.peerId = peerId;
  }

  async connect(): Promise<void> {
    const config = {
      appId: 'retro-board-v1',
      rtcConfig: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:global.stun.twilio.com:3478' }
        ]
      }
    };

    this.room = joinRoom(config, this.roomId);

    // Setup peer event listeners
    this.room.onPeerJoin(peerId => {
      console.log('Peer joined:', peerId);
      this.onPeerJoined?.(peerId);
    });

    this.room.onPeerLeave(peerId => {
      console.log('Peer left:', peerId);
      this.onPeerLeft?.(peerId);
    });

    // Setup message channels
    const [sendFullState, receiveFullState] = this.room.makeAction('full_state');
    const [sendMessage, receiveMessage] = this.room.makeAction('message');

    receiveFullState((state: AppState, peerId: string) => {
      this.onStateReceived?.(state, peerId);
    });

    receiveMessage((message: Message, peerId: string) => {
      this.onMessageReceived?.(message, peerId);
    });

    // Store send functions
    (this as any).sendFullState = sendFullState;
    (this as any).sendMessage = sendMessage;
  }

  sendState(state: AppState, targetPeerId?: string): void {
    const send = (this as any).sendFullState;
    if (send) {
      targetPeerId ? send(state, targetPeerId) : send(state);
    }
  }

  broadcastMessage(message: Message): void {
    const send = (this as any).sendMessage;
    if (send) {
      send(message);
    }
  }

  setOnStateReceived(handler: (state: AppState, peerId: string) => void): void {
    this.onStateReceived = handler;
  }

  setOnMessageReceived(handler: (message: Message, peerId: string) => void): void {
    this.onMessageReceived = handler;
  }

  setOnPeerJoined(handler: (peerId: string) => void): void {
    this.onPeerJoined = handler;
  }

  setOnPeerLeft(handler: (peerId: string) => void): void {
    this.onPeerLeft = handler;
  }

  disconnect(): void {
    if (this.room) {
      this.room.leave();
      this.room = null;
    }
  }
}
```

### 9. Build Configuration

#### Vite Config
```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  base: './', // For GitHub Pages
  build: {
    target: 'esnext',
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'esbuild', // Use esbuild for minification
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html')
      },
      output: {
        entryFileNames: 'app.js',
        chunkFileNames: 'chunks/[name].[hash].js',
        assetFileNames: 'assets/[name].[hash][extname]'
      }
    },
    esbuild: {
      target: 'esnext',
      treeShaking: true
    }
  },
  esbuild: {
    jsxFactory: 'h',
    jsxFragment: 'Fragment',
    tsconfigRaw: {
      compilerOptions: {
        experimentalDecorators: true,
        useDefineForClassFields: false
      }
    }
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src')
    }
  },
  server: {
    port: 3000,
    open: true
  }
});
```

#### TypeScript Config
```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": false,
    "module": "ESNext",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,

    /* Decorators */
    "experimentalDecorators": true,

    /* Path mapping */
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

#### Package.json
```json
{
  "name": "p2p-retro-board",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "lit": "^3.1.0",
    "@lit/context": "^1.1.0",
    "trystero": "^0.19.3",
    "nanoid": "^5.0.0"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "typescript": "^5.3.0",
    "@types/node": "^20.0.0"
  }
}
```

### 10. Key Implementation Details

#### App Root Component
```typescript
// src/app-root.ts
import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { provide } from '@lit/context';
import { appStateContext, StateManager, stateManager } from './state/store';
import { P2PRoom } from './p2p/room';
import { nanoid } from 'nanoid';

@customElement('app-root')
export class AppRoot extends LitElement {
  @provide({ context: appStateContext })
  @state()
  private appState = stateManager.getState();

  private p2pRoom: P2PRoom | null = null;
  private roomId: string;
  private peerId: string;

  constructor() {
    super();
    
    // Get or generate room ID
    this.roomId = window.location.hash.slice(1) || this.generateRoomId();
    if (!window.location.hash) {
      window.location.hash = this.roomId;
    }

    // Generate peer ID
    this.peerId = nanoid(8);
    
    // Subscribe to state changes
    stateManager.subscribe(state => {
      this.appState = state;
    });
  }

  async connectedCallback() {
    super.connectedCallback();
    
    // Initialize P2P
    await this.initializeP2P();
  }

  private async initializeP2P() {
    this.p2pRoom = new P2PRoom(this.roomId, this.peerId);
    
    this.p2pRoom.setOnPeerJoined(peerId => {
      // Send full state to new peer
      this.p2pRoom?.sendState(stateManager.getState(), peerId);
    });

    this.p2pRoom.setOnStateReceived((state, peerId) => {
      // Merge received state if newer
      if (state.version > stateManager.getState().version) {
        stateManager.setState(state);
      }
    });

    this.p2pRoom.setOnMessageReceived((message, peerId) => {
      // Handle incremental updates
      this.handleMessage(message);
    });

    await this.p2pRoom.connect();
  }

  private generateRoomId(): string {
    return 'retro-' + nanoid(10);
  }

  private handleMessage(message: Message) {
    // Process P2P messages
    switch (message.type) {
      case MessageType.ADD_NOTE:
        stateManager.addNote(message.payload);
        break;
      case MessageType.UPDATE_NOTE:
        stateManager.updateNote(message.payload.id, message.payload.updates);
        break;
      case MessageType.DELETE_NOTE:
        stateManager.deleteNote(message.payload.id);
        break;
      case MessageType.VOTE_NOTE:
        stateManager.voteNote(message.payload.id, message.peerId);
        break;
      case MessageType.TOGGLE_REVEAL:
        stateManager.toggleReveal();
        break;
      case MessageType.CLEAR_BOARD:
        stateManager.clearBoard();
        break;
    }
  }

  static styles = css`
    :host {
      display: block;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }
  `;

  render() {
    return html`
      <app-header></app-header>
      <retro-board></retro-board>
      <status-bar></status-bar>
      <toast-container></toast-container>
    `;
  }
}
```

### 11. Error Handling & Edge Cases

#### Connection Issues
- Show reconnecting status in status bar
- Queue updates while disconnected
- Sync when reconnected
- Fallback to localStorage if isolated

#### Conflicts
- Use version numbers + timestamps
- Last write wins (LWW) strategy
- Show conflict indicator if detected
- Allow manual refresh to sync

#### Browser Compatibility
- Check WebRTC support on load
- Show error message for unsupported browsers
- Gracefully degrade features

### 12. Build Output

**Development:**
```bash
npm run dev
# Opens http://localhost:3000
```

**Production Build:**
```bash
npm run build
# Outputs to dist/:
# - index.html (with inlined/linked assets)
# - app.js (bundled TypeScript)
# - assets/ (CSS, other files)
```

**GitHub Pages Deployment:**
- Push `dist/` folder contents to `gh-pages` branch
- Or use GitHub Actions to auto-build and deploy

### 13. Success Criteria
- [ ] TypeScript compiles without errors
- [ ] All Lit components render correctly
- [ ] Can create session and share link
- [ ] Multiple peers can join and see same board
- [ ] Notes sync in real-time (<500ms latency)
- [ ] State persists if 1+ peer remains
- [ ] New joiners get full state within 2 seconds
- [ ] Works on mobile, tablet, desktop
- [ ] Survives page refresh (via localStorage)
- [ ] Build produces optimized bundle (<200KB gzipped)
- [ ] No console errors in normal operation

---

**Deliverable:** Modern TypeScript + Lit web app bundled with Vite/esbuild, ready for GitHub Pages deployment.