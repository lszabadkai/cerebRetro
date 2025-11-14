import { create } from 'zustand'
import * as Y from 'yjs'
import { WebrtcProvider } from 'y-webrtc'
import { Template, Card, Column, BoardSettings, User } from '../types'
import { generateId, saveToLocalStorage, loadFromLocalStorage } from '../utils'
import { APP_CONFIG } from '../constants/config'

interface BoardState {
  // Yjs document and provider
  ydoc: Y.Doc | null
  provider: WebrtcProvider | null
  isInitialized: boolean

  // Board data (derived from Yjs)
  boardId: string
  templateId: string
  title: string
  columns: Column[]
  cards: Card[]
  users: Map<string, User>
  settings: BoardSettings

  // Yjs arrays and maps
  yColumns: Y.Array<Column> | null
  yCards: Y.Array<Card> | null
  yUsers: Y.Map<User> | null
  ySettings: Y.Map<any> | null

  // Actions
  initializeBoard: (roomId: string, template: Template, isHost: boolean) => Promise<void>
  joinBoard: (roomId: string) => Promise<void>
  destroyBoard: () => void

  // Card operations
  addCard: (columnId: string, content: string, author: User) => string
  updateCard: (cardId: string, updates: Partial<Card>) => void
  deleteCard: (cardId: string) => void
  moveCard: (cardId: string, newColumnId: string) => void

  // Voting operations
  voteCard: (cardId: string, userId: string) => void
  unvoteCard: (cardId: string, userId: string) => void
  toggleReaction: (cardId: string, userId: string, reaction: 'heart' | 'thumbsup' | 'lightbulb') => void

  // Board settings
  updateSettings: (newSettings: Partial<BoardSettings>) => void
  toggleVoting: () => void
  lockBoard: (locked: boolean) => void
  clearAllCards: () => void

  // User management
  addUser: (user: User) => void
  updateUser: (userId: string, updates: Partial<User>) => void
  removeUser: (userId: string) => void

  // Persistence (host only)
  saveBoardToLocal: () => void
  loadBoardFromLocal: (roomId: string) => boolean
}

export const useBoardStore = create<BoardState>((set, get) => ({
  // Initial state
  ydoc: null,
  provider: null,
  isInitialized: false,

  boardId: '',
  templateId: '',
  title: '',
  columns: [],
  cards: [],
  users: new Map(),
  settings: {
    votingEnabled: false,
    votesPerUser: APP_CONFIG.defaultVotesPerUser,
    maxVotesPerCard: APP_CONFIG.maxVotesPerCard,
    isLocked: false,
  },

  yColumns: null,
  yCards: null,
  yUsers: null,
  ySettings: null,

  // Initialize board as host (creating new board)
  initializeBoard: async (roomId: string, template: Template, isHost: boolean) => {
    // Cleanup existing connection if any
    const currentState = get()
    if (currentState.provider) {
      currentState.provider.destroy()
    }
    if (currentState.ydoc) {
      currentState.ydoc.destroy()
    }

    const ydoc = new Y.Doc()
    const provider = new WebrtcProvider(roomId, ydoc, {
      signaling: ['wss://signaling.yjs.dev'],
    })

    // Create Yjs shared types
    const yColumns = ydoc.getArray<Column>('columns')
    const yCards = ydoc.getArray<Card>('cards')
    const yUsers = ydoc.getMap<User>('users')
    const ySettings = ydoc.getMap<any>('settings')

    // Initialize with template data (only if host)
    if (isHost && yColumns.length === 0) {
      // Add columns from template
      yColumns.push(template.columns)

      // Initialize settings
      ySettings.set('votingEnabled', false)
      ySettings.set('votesPerUser', APP_CONFIG.defaultVotesPerUser)
      ySettings.set('maxVotesPerCard', APP_CONFIG.maxVotesPerCard)
      ySettings.set('isLocked', false)
    }

    // Set up observers for real-time updates
    const updateFromYjs = () => {
      const columns = yColumns.toArray()
      const cards = yCards.toArray()
      const users = new Map()
      yUsers.forEach((user, key) => {
        users.set(key, user)
      })

      const settings = {
        votingEnabled: ySettings.get('votingEnabled') || false,
        votesPerUser: ySettings.get('votesPerUser') || APP_CONFIG.defaultVotesPerUser,
        maxVotesPerCard: ySettings.get('maxVotesPerCard') || APP_CONFIG.maxVotesPerCard,
        isLocked: ySettings.get('isLocked') || false,
      }

      set({
        columns,
        cards,
        users,
        settings,
      })
    }

    // Listen for changes
    yColumns.observe(updateFromYjs)
    yCards.observe(updateFromYjs)
    yUsers.observe(updateFromYjs)
    ySettings.observe(updateFromYjs)

    // Wait for provider to connect
    await new Promise<void>((resolve) => {
      provider.on('status', (event: { connected: boolean }) => {
        if (event.connected) {
          resolve()
        }
      })
    })

    // Update state
    set({
      ydoc,
      provider,
      isInitialized: true,
      boardId: roomId,
      templateId: template.id,
      title: `${template.name} Board`,
      yColumns,
      yCards,
      yUsers,
      ySettings,
    })

    // Initial data sync
    updateFromYjs()
  },

  // Join existing board
  joinBoard: async (roomId: string) => {
    // Cleanup existing connection if any
    const currentState = get()
    if (currentState.provider) {
      currentState.provider.destroy()
    }
    if (currentState.ydoc) {
      currentState.ydoc.destroy()
    }

    const ydoc = new Y.Doc()
    const provider = new WebrtcProvider(roomId, ydoc, {
      signaling: ['wss://signaling.yjs.dev'],
    })

    const yColumns = ydoc.getArray<Column>('columns')
    const yCards = ydoc.getArray<Card>('cards')
    const yUsers = ydoc.getMap<User>('users')
    const ySettings = ydoc.getMap<any>('settings')

    // Set up observers
    const updateFromYjs = () => {
      const columns = yColumns.toArray()
      const cards = yCards.toArray()
      const users = new Map()
      yUsers.forEach((user, key) => {
        users.set(key, user)
      })

      const settings = {
        votingEnabled: ySettings.get('votingEnabled') || false,
        votesPerUser: ySettings.get('votesPerUser') || APP_CONFIG.defaultVotesPerUser,
        maxVotesPerCard: ySettings.get('maxVotesPerCard') || APP_CONFIG.maxVotesPerCard,
        isLocked: ySettings.get('isLocked') || false,
      }

      set({
        columns,
        cards,
        users,
        settings,
      })
    }

    yColumns.observe(updateFromYjs)
    yCards.observe(updateFromYjs)
    yUsers.observe(updateFromYjs)
    ySettings.observe(updateFromYjs)

    // Wait for initial sync
    await new Promise<void>((resolve) => {
      provider.on('synced', () => {
        resolve()
      })
    })

    set({
      ydoc,
      provider,
      isInitialized: true,
      boardId: roomId,
      yColumns,
      yCards,
      yUsers,
      ySettings,
    })

    updateFromYjs()
  },

  // Destroy board and clean up
  destroyBoard: () => {
    const { provider, ydoc } = get()

    if (provider) {
      provider.destroy()
    }

    if (ydoc) {
      ydoc.destroy()
    }

    set({
      ydoc: null,
      provider: null,
      isInitialized: false,
      boardId: '',
      templateId: '',
      title: '',
      columns: [],
      cards: [],
      users: new Map(),
      yColumns: null,
      yCards: null,
      yUsers: null,
      ySettings: null,
    })
  },

  // Add new card
  addCard: (columnId: string, content: string, author: User) => {
    const { yCards } = get()
    if (!yCards) return ''

    const cardId = generateId()
    const newCard: Card = {
      id: cardId,
      columnId,
      content,
      author: {
        id: author.id,
        name: author.name,
        color: author.color,
      },
      votes: [],
      reactions: {
        heart: [],
        thumbsup: [],
        lightbulb: [],
      },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }

    yCards.push([newCard])
    return cardId
  },

  // Update existing card
  updateCard: (cardId: string, updates: Partial<Card>) => {
    const { yCards } = get()
    if (!yCards) return

    const cardIndex = yCards.toArray().findIndex(card => card.id === cardId)
    if (cardIndex === -1) return

    const existingCard = yCards.get(cardIndex)
    const updatedCard = {
      ...existingCard,
      ...updates,
      updatedAt: Date.now(),
    }

    yCards.delete(cardIndex, 1)
    yCards.insert(cardIndex, [updatedCard])
  },

  // Delete card
  deleteCard: (cardId: string) => {
    const { yCards } = get()
    if (!yCards) return

    const cardIndex = yCards.toArray().findIndex(card => card.id === cardId)
    if (cardIndex !== -1) {
      yCards.delete(cardIndex, 1)
    }
  },

  // Move card to different column
  moveCard: (cardId: string, newColumnId: string) => {
    get().updateCard(cardId, { columnId: newColumnId })
  },

  // Vote on card
  voteCard: (cardId: string, userId: string) => {
    const { yCards, settings } = get()
    if (!yCards) return

    const cardIndex = yCards.toArray().findIndex(card => card.id === cardId)
    if (cardIndex === -1) return

    const card = yCards.get(cardIndex)

    // Check vote limits
    if (card.votes.length >= settings.maxVotesPerCard) return
    if (card.votes.includes(userId)) return // Already voted

    const updatedVotes = [...card.votes, userId]
    get().updateCard(cardId, { votes: updatedVotes })
  },

  // Remove vote from card
  unvoteCard: (cardId: string, userId: string) => {
    const { yCards } = get()
    if (!yCards) return

    const cardIndex = yCards.toArray().findIndex(card => card.id === cardId)
    if (cardIndex === -1) return

    const card = yCards.get(cardIndex)
    const updatedVotes = card.votes.filter(id => id !== userId)
    get().updateCard(cardId, { votes: updatedVotes })
  },

  // Toggle reaction on card
  toggleReaction: (cardId: string, userId: string, reaction: 'heart' | 'thumbsup' | 'lightbulb') => {
    const { yCards } = get()
    if (!yCards) return

    const cardIndex = yCards.toArray().findIndex(card => card.id === cardId)
    if (cardIndex === -1) return

    const card = yCards.get(cardIndex)
    const reactionArray = card.reactions[reaction]
    const hasReacted = reactionArray.includes(userId)

    const updatedReactions = {
      ...card.reactions,
      [reaction]: hasReacted
        ? reactionArray.filter(id => id !== userId)
        : [...reactionArray, userId]
    }

    get().updateCard(cardId, { reactions: updatedReactions })
  },

  // Update board settings
  updateSettings: (newSettings: Partial<BoardSettings>) => {
    const { ySettings } = get()
    if (!ySettings) return

    Object.entries(newSettings).forEach(([key, value]) => {
      ySettings.set(key, value)
    })
  },

  // Toggle voting mode
  toggleVoting: () => {
    const { settings } = get()
    get().updateSettings({ votingEnabled: !settings.votingEnabled })
  },

  // Lock/unlock board
  lockBoard: (locked: boolean) => {
    get().updateSettings({ isLocked: locked })
  },

  // Clear all cards
  clearAllCards: () => {
    const { yCards } = get()
    if (!yCards) return

    yCards.delete(0, yCards.length)
  },

  // Add user to board
  addUser: (user: User) => {
    const { yUsers } = get()
    if (!yUsers) return

    yUsers.set(user.id, user)
  },

  // Update user info
  updateUser: (userId: string, updates: Partial<User>) => {
    const { yUsers } = get()
    if (!yUsers) return

    const existingUser = yUsers.get(userId)
    if (existingUser) {
      yUsers.set(userId, { ...existingUser, ...updates })
    }
  },

  // Remove user from board
  removeUser: (userId: string) => {
    const { yUsers } = get()
    if (!yUsers) return

    yUsers.delete(userId)
  },

  // Save board to local storage (host only)
  saveBoardToLocal: () => {
    const { boardId, ydoc } = get()
    if (!ydoc || !boardId) return

    try {
      const boardState = {
        boardId,
        templateId: get().templateId,
        title: get().title,
        columns: get().columns,
        cards: get().cards,
        settings: get().settings,
      }

      saveToLocalStorage(`board_${boardId}`, boardState)
    } catch (error) {
      console.error('Failed to save board to local storage:', error)
    }
  },

  // Load board from local storage
  loadBoardFromLocal: (roomId: string): boolean => {
    try {
      const savedBoard = loadFromLocalStorage<any>(`board_${roomId}`)
      if (savedBoard) {
        set({
          boardId: savedBoard.boardId || '',
          templateId: savedBoard.templateId || '',
          title: savedBoard.title || '',
          columns: savedBoard.columns || [],
          cards: savedBoard.cards || [],
          settings: savedBoard.settings || get().settings,
        })
        return true
      }
    } catch (error) {
      console.error('Failed to load board from local storage:', error)
    }
    return false
  },
}))