# P2P Retro Board

A peer-to-peer retrospective board built with Vite, TypeScript, and Lit. It uses WebRTC (via Trystero) to synchronise state directly between participants and can be hosted as static assets (e.g. GitHub Pages).

## Getting Started

```bash
npm install
npm run dev
```

Open the printed URL (defaults to `http://localhost:3000`) to start a new retro session. Share the URL (including the hash fragment) with teammates so they can join the same session.

## Production Build

```bash
npm run build
```

The build output is written to `dist/` and can be deployed to any static host. Use `npm run preview` to locally serve the production build for verification.

## Features

- Hash-based room IDs for easy sharing
- Real-time peer-to-peer state synchronisation
- Three retro columns with vote, edit, delete, and reveal controls
- Export options for JSON, Markdown, and CSV
- Responsive layout with Lit web components
- Local storage persistence for offline resilience
