# Retro Board

A collaborative open-source retrospective board built with React, TypeScript, and tldraw. Create and organize sticky notes on a shared canvas with real-time peer-to-peer synchronization for agile retrospectives.

## Features

### 🎯 **Core Retrospective**
- **Full-viewport canvas** with pan, zoom, and selection
- **Three background lanes** (Start, Stop, Continue) as locked frames
- **Sticky notes** that can be created, edited, moved, resized, and deleted
- **Double-click** anywhere to create sticky notes at cursor position
- **Color customization** with keyboard shortcuts (1-7 keys)
- **Keyboard shortcuts** for power users

### 🤝 **Real-time Collaboration**
- **Peer-to-peer synchronization** using Yjs + WebRTC (no server required!)
- **Live cursors** showing where teammates are working
- **User presence** with names, colors, and online indicators
- **Session sharing** via URLs or session codes
- **QR codes** for easy mobile joining
- **Offline-first** - works without internet, syncs when peers connect

### 🛠 **User Experience**
- **Session management** - create new sessions or join existing ones
- **User settings** - customize name, color, and theme preferences
- **Auto-save** to localStorage as backup
- **Light/dark mode** support (follows system preference or manual)
- **Responsive design** that works on desktop and mobile
- **Accessibility** features with ARIA labels and keyboard navigation

## Tech Stack

- **React 18** with TypeScript
- **Vite** for development and building
- **@tldraw/tldraw v2** for canvas functionality
- **Yjs + y-webrtc** for peer-to-peer real-time collaboration
- **React Router** for session routing
- **QR code generation** for easy sharing
- **CSS** with system theme support

## Quick Start

### Prerequisites

- Node.js 18+ and npm (or yarn/pnpm)

### Installation

1. Clone or download this repository
2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

4. Open http://localhost:5173 in your browser

### Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## Usage

### Creating & Joining Sessions

1. **Home Page**: Visit `/` to see session options
2. **Create Session**: Click "Create Session" to start a new collaborative board
3. **Join Session**: Enter a session code to join an existing board
4. **Share Session**: Use the "Invite" button to copy the session link or show a QR code

### Collaborative Editing

- **Real-time sync**: Changes appear instantly across all connected browsers
- **Live cursors**: See where teammates are working with colored cursors
- **User presence**: View who's online in the top-right presence bar
- **Offline support**: Work alone and sync when teammates join

### Canvas Navigation

- **Pan**: Click and drag on empty space, or use arrow keys
- **Zoom**: Mouse wheel or trackpad pinch
- **Select**: Click on sticky notes to select them
- **Multi-select**: Hold Ctrl/Cmd and click multiple items

### Sticky Notes

- **Create**: Double-click anywhere on canvas or press `S`
- **Edit**: Double-click a sticky note to edit its text
- **Move**: Drag sticky notes around the canvas
- **Resize**: Drag the corners/edges of selected sticky notes
- **Change color**: Press keys `1-7` to change color of selected stickies
- **Delete**: Select sticky notes and press `Delete`/`Backspace`

### Keyboard Shortcuts

- `S` - Create new sticky note at viewport center
- `Double-click` - Create sticky note at cursor position
- `1-7` - Change selected sticky colors
- `Delete` or `Backspace` - Delete selected items
- `Escape` - Clear selection
- `?` - Toggle help overlay

### User Settings

Click the "Settings" button in the presence bar to:
- **Set display name** - Choose how you appear to teammates
- **Pick user color** - Select your cursor and presence color
- **Choose theme** - System, light, or dark mode

## Architecture

### P2P Collaboration

The app uses a **serverless peer-to-peer architecture**:

- **Yjs CRDT**: Conflict-free replicated data types ensure consistent state across peers
- **y-webrtc Provider**: WebRTC connections for direct peer-to-peer sync
- **Public signaling**: Uses `wss://signaling.yjs.dev` for initial peer discovery
- **STUN servers**: Google/Twilio STUN servers help with NAT traversal
- **No backend required**: Everything works client-side with P2P connections

### Key Components

```
src/
├── pages/
│   ├── Home.tsx              # Session creation/joining
│   └── Board.tsx             # Collaborative board with tldraw
├── components/
│   ├── PresenceBar.tsx       # Online users and controls
│   ├── LiveCursors.tsx       # Real-time cursor display
│   ├── SettingsDialog.tsx    # User preferences
│   └── InviteDialog.tsx      # Session sharing
├── realtime/
│   ├── yjs.ts               # Yjs setup and user management
│   └── binding.ts           # Tldraw ↔ Yjs synchronization
└── retroContent.ts          # Initial lane seeding
```

### Data Flow

1. **Session Creation**: Generate nanoid, navigate to `/board/:id`
2. **Yjs Connection**: Create Y.Doc and WebrtcProvider for room `retro-board-${id}`
3. **Tldraw Binding**: Sync tldraw store ↔ Yjs Y.Map bidirectionally
4. **Presence Sync**: User awareness (name, color, cursor) via Yjs awareness
5. **Local Persistence**: Backup to localStorage per session

## Development

### Project Structure

- **Routing**: React Router with `/` (home) and `/board/:id` (session)
- **State Management**: tldraw store + Yjs for collaborative state
- **Styling**: CSS modules with light/dark mode support
- **Type Safety**: Full TypeScript coverage

### Testing Collaboration

1. Start dev server: `npm run dev`
2. Open two browser windows/tabs
3. Create session in first window
4. Copy session URL to second window
5. Make changes in both - see real-time sync!

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint

## Browser Compatibility

- **Modern browsers** with WebRTC support (Chrome, Firefox, Safari, Edge)
- **Local storage** for user settings and backup
- **Canvas API** for drawing functionality

## Extending the App

### Adding More Lane Templates

Modify `src/retroContent.ts` to create different retrospective formats:

```typescript
// Example: Mad, Sad, Glad format
const lanes = [
  { name: 'Mad', color: 'red', x: startX },
  { name: 'Sad', color: 'blue', x: startX + frameWidth + frameSpacing },
  { name: 'Glad', color: 'green', x: startX + (frameWidth + frameSpacing) * 2 }
]
```

### Custom Sticky Colors

Update `STICKY_COLORS` array in `src/pages/Board.tsx`:

```typescript
const STICKY_COLORS = ['yellow', 'orange', 'red', 'violet', 'blue', 'light-blue', 'green', 'pink']
```

### Different Storage Backends

Replace localStorage in persistence hooks with:
- IndexedDB for larger storage
- Cloud storage APIs
- Custom backend integration

## Security & Privacy

- **No authentication** - sessions are public-by-link
- **No data collection** - everything stays in browser/P2P network
- **Anonymous users** - only display name and color stored locally
- **Session isolation** - each session has independent data

⚠️ **Important**: Anyone with the session link can join and edit. Treat sessions as public collaborative spaces.

## Contributing

This is an open-source project. Contributions welcome!

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

### Ideas for Contributions

- **Export functionality**: PNG/PDF export of boards
- **Room management**: Password-protected sessions
- **Enhanced presence**: Voice/video integration
- **Templates**: More retrospective formats
- **Analytics**: Session insights and metrics

## License

MIT License - see the license header in each source file.

## Troubleshooting

### Common Issues

1. **No peers connecting**: Check network/firewall settings. WebRTC needs open ports.

2. **Sync not working**: Clear localStorage and refresh both browsers: `localStorage.clear()`

3. **Performance issues**: Reduce number of sticky notes or refresh the page.

4. **Mobile issues**: Ensure modern mobile browser with WebRTC support.

### Testing P2P Locally

- **Same computer**: Open multiple browser windows/tabs
- **Same network**: Use `--host` flag: `npm run dev -- --host`
- **Different networks**: Deploy to public URL (Vercel, Netlify, etc.)

### Debug Mode

Open browser dev tools to see:
- Yjs connection logs
- WebRTC peer connection status
- tldraw store changes
- Awareness state updates