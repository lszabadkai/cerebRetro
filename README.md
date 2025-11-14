# CerebRetro 🎯

A privacy-first, peer-to-peer retrospective tool for teams. Built with React, TypeScript, and WebRTC for secure, real-time collaboration without storing any data on servers.

## ✨ Features

### 🔒 Privacy-First
- **Zero Data Storage** - Everything lives in your browser
- **P2P Connections** - Direct peer-to-peer communication via WebRTC
- **No Servers** - No central database or backend infrastructure
- **Local Only** - Board data disappears when you close the tab

### 🚀 Real-time Collaboration
- **Live Updates** - See changes instantly across all participants
- **CRDT Technology** - Conflict-free collaborative editing with Yjs
- **User Presence** - See who's online and their activity
- **Reactions** - React to cards with emojis (❤️ 👍 💡)

### 🗳️ Flexible Voting System
- **Configurable Votes** - Set votes per user (3, 5, 7, 10, 15)
- **Vote Limits** - Prevent vote stacking with per-card limits
- **Real-time Results** - Cards automatically sort by vote count
- **Host Controls** - Start/stop voting with one click

### 📋 Multiple Templates
1. **Start, Stop, Continue** - Classic retrospective format
2. **What Went Well / Needs Improvement / Action Items** - Structured feedback
3. **4Ls** - Liked, Learned, Lacked, Longed For
4. **Blank Board** - Customizable starting point

### 📊 Export Options
- **CSV** - For Excel, Google Sheets, etc.
- **JSON** - Full data export for developers
- **Markdown** - Copy formatted text for Slack/Notion

### 👑 Host Features
- **Board Locking** - Prevent new cards during discussion
- **Clear All Cards** - Fresh start with confirmation
- **Voting Configuration** - Adjust voting rules in real-time
- **Board Statistics** - Track cards and votes

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Modern browser with WebRTC support (Chrome 90+, Firefox 88+, Safari 14+)

### Installation
```bash
# Clone the repository
git clone https://github.com/yourusername/cerebretro.git
cd cerebretro

# Install dependencies
npm install

# Start development server
npm run dev
```

Visit `http://localhost:3000` to start using CerebRetro!

### Building for Production
```bash
# Build the application
npm run build

# Preview the build
npm run preview
```

## 🏗️ Architecture

### Technology Stack
- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **Build Tool**: Vite (fast HMR and optimized builds)
- **P2P Library**: PeerJS (WebRTC abstraction)
- **CRDT**: Yjs (conflict-free collaborative editing)
- **State Management**: Zustand (lightweight state management)
- **Routing**: React Router

### Data Flow
```
User A Browser ←─────────────→ User B Browser
     ↓ (only for initial connection)
  PeerJS Signaling Server
     (no data stored)
```

### Key Components
- **P2P Store** - Manages peer connections and user presence
- **Board Store** - Handles board state with Yjs CRDT
- **Template System** - Predefined board layouts
- **Export System** - Client-side data export

## 📱 Usage

### Creating a Board
1. Visit the homepage
2. Click "Create New Board"
3. Select a template
4. Share the generated URL with participants

### Joining a Board
1. Click the shared board link
2. Enter your name (or use a random one)
3. Start collaborating immediately

### Host Controls
- **Toggle Voting**: Enable/disable voting mode
- **Lock Board**: Prevent new cards from being added
- **Clear Cards**: Remove all cards with confirmation
- **Export Data**: Download in CSV, JSON, or copy as Markdown

### Adding Cards
- Click "+ Add Card" in any column
- Type your retrospective item (max 500 characters)
- Cards appear instantly for all participants

### Voting
- Host enables voting mode
- Click vote buttons on cards (configurable limits)
- Cards automatically sort by vote count
- See real-time vote tallies

## 🔧 Configuration

### Environment Variables
No environment variables needed! Everything runs client-side.

### Customization
- **Templates**: Edit `src/constants/templates.ts`
- **Colors**: Modify `tailwind.config.js` and theme colors
- **P2P Settings**: Adjust `src/constants/config.ts`

## 🌐 Browser Support

| Browser | Version | Support |
|---------|---------|---------|
| Chrome  | 90+     | ✅ Full |
| Firefox | 88+     | ✅ Full |
| Safari  | 14+     | ✅ Full |
| Edge    | 90+     | ✅ Full |

**Requirements:**
- WebRTC RTCDataChannel support
- ES2020 features
- LocalStorage API

## 📝 Development

### Project Structure
```
src/
├── components/          # Reusable UI components
├── pages/              # Route pages
├── stores/             # State management (Zustand)
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── constants/          # App configuration
└── styles/             # CSS and styling
```

### Key Files
- `src/stores/p2pStore.ts` - P2P connection management
- `src/stores/boardStore.ts` - Board state with Yjs
- `src/constants/templates.ts` - Board templates
- `src/utils/export.ts` - Export functionality

### Scripts
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript strict mode
- Use meaningful component and variable names
- Write JSDoc comments for complex functions
- Test cross-browser compatibility

## 🐛 Known Limitations

- **Connection Limits**: Works best with 2-20 users (mesh network)
- **No Offline Mode**: Requires active internet connection
- **Firewall Issues**: ~10-15% may fail to connect behind strict firewalls
- **No Persistence**: Boards disappear when all users leave

## 🔮 Future Enhancements

- [ ] Mobile app (React Native)
- [ ] Board templates import/export
- [ ] Anonymous voting mode
- [ ] Timer with notifications
- [ ] Card grouping/clustering
- [ ] Integration webhooks (Slack, Teams)

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙋 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/cerebretro/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/cerebretro/discussions)

## 🎯 Why CerebRetro?

**Privacy**: No data ever leaves your device except to other participants
**Simplicity**: No accounts, no setup, no configuration
**Speed**: Instant board creation and real-time collaboration
**Cost**: Completely free, no premium tiers or limits

Built with ❤️ for teams who value privacy and simplicity.