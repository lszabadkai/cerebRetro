// Core Types
export interface User {
  id: string // Peer ID
  name: string
  color: string
  isHost: boolean
  lastSeen: number
  isConnected: boolean
}

export interface Card {
  id: string
  columnId: string
  content: string
  author: {
    id: string
    name: string
    color: string
  }
  votes: string[] // Array of voter peer IDs
  reactions: {
    heart: string[]
    thumbsup: string[]
    lightbulb: string[]
  }
  createdAt: number
  updatedAt: number
}

export interface Column {
  id: string
  title: string
  color: string
  order: number
}

export interface Template {
  id: string
  name: string
  description: string
  columns: Column[]
}

export interface BoardSettings {
  votingEnabled: boolean
  votesPerUser: number
  maxVotesPerCard: number
  isLocked: boolean
}

export interface BoardState {
  boardId: string
  templateId: string
  title: string
  columns: Column[]
  cards: Card[]
  users: Map<string, User>
  settings: BoardSettings
  host: string // Current host peer ID
}

// P2P and Connection Types
export interface ConnectionStatus {
  isConnected: boolean
  isConnecting: boolean
  error: string | null
}

export interface PeerMessage {
  type: 'join' | 'leave' | 'heartbeat' | 'state-update'
  data: any
  timestamp: number
  senderId: string
}

// Export Types
export interface ExportData {
  boardTitle: string
  exportedAt: string
  columns: Array<{
    title: string
    cards: Array<{
      content: string
      author: string
      votes: number
      reactions: {
        hearts: number
        thumbsups: number
        lightbulbs: number
      }
    }>
  }>
}

// UI State Types
export interface UIState {
  isTemplateModalOpen: boolean
  isShareModalOpen: boolean
  isExportModalOpen: boolean
  selectedTemplate: Template | null
}

// Reactions
export type ReactionType = 'heart' | 'thumbsup' | 'lightbulb'