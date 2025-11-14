import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import Peer, { DataConnection } from 'peerjs'
import { P2P_CONFIG } from '../constants/config'
import { generatePeerId, getRandomName, getRandomColor } from '../utils'
import { User, ConnectionStatus } from '../types'

interface P2PState {
  // Peer instance and connection status
  peer: Peer | null
  peerId: string | null
  isInitialized: boolean
  connectionStatus: ConnectionStatus

  // User info
  currentUser: User | null

  // Connections
  connections: Map<string, DataConnection>
  connectedPeers: Map<string, User>

  // Host information
  isHost: boolean
  hostPeerId: string | null

  // Actions
  initializePeer: (userName?: string) => Promise<string>
  connectToPeer: (peerId: string) => Promise<void>
  sendMessage: (message: any, targetPeerId?: string) => void
  broadcastMessage: (message: any) => void
  disconnect: () => void
  setAsHost: () => void
  transferHost: (newHostId: string) => void

  // Internal methods
  handleIncomingConnection: (connection: DataConnection) => void
  handleConnectionClose: (peerId: string) => void
  cleanup: () => void
}

export const useP2PStore = create<P2PState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    peer: null,
    peerId: null,
    isInitialized: false,
    connectionStatus: {
      isConnected: false,
      isConnecting: false,
      error: null,
    },

    currentUser: null,
    connections: new Map(),
    connectedPeers: new Map(),
    isHost: false,
    hostPeerId: null,

    // Initialize PeerJS instance
    initializePeer: async (userName?: string) => {
      const state = get()
      if (state.peer) {
        return state.peerId!
      }

      return new Promise((resolve, reject) => {
        try {
          const peerId = generatePeerId()
          const peer = new Peer(peerId, {
            host: P2P_CONFIG.peerjs.host,
            port: P2P_CONFIG.peerjs.port,
            path: P2P_CONFIG.peerjs.path,
            secure: P2P_CONFIG.peerjs.secure,
            debug: P2P_CONFIG.peerjs.debug,
            config: {
              iceServers: P2P_CONFIG.iceServers,
            },
          })

          const user: User = {
            id: peerId,
            name: userName || getRandomName(),
            color: getRandomColor(),
            isHost: false,
            lastSeen: Date.now(),
            isConnected: true,
          }

          peer.on('open', (id) => {
            console.log('Peer initialized with ID:', id)
            set({
              peer,
              peerId: id,
              isInitialized: true,
              currentUser: { ...user, id },
              connectionStatus: {
                isConnected: true,
                isConnecting: false,
                error: null,
              },
            })
            resolve(id)
          })

          peer.on('connection', (connection) => {
            console.log('Incoming connection from:', connection.peer)
            get().handleIncomingConnection(connection)
          })

          peer.on('error', (error) => {
            console.error('Peer error:', error)
            set({
              connectionStatus: {
                isConnected: false,
                isConnecting: false,
                error: error.message,
              },
            })
            reject(error)
          })

          peer.on('close', () => {
            console.log('Peer connection closed')
            get().cleanup()
          })

          set({
            peer,
            peerId,
            isInitialized: false,
            connectionStatus: {
              isConnected: false,
              isConnecting: true,
              error: null,
            },
          })

        } catch (error) {
          console.error('Failed to initialize peer:', error)
          reject(error)
        }
      })
    },

    // Connect to another peer (for joining a board)
    connectToPeer: async (targetPeerId: string) => {
      const { peer, peerId } = get()
      if (!peer || !peerId) {
        throw new Error('Peer not initialized')
      }

      return new Promise((resolve, reject) => {
        try {
          set({
            connectionStatus: {
              isConnected: false,
              isConnecting: true,
              error: null,
            },
          })

          const connection = peer.connect(targetPeerId)

          connection.on('open', () => {
            console.log('Connected to peer:', targetPeerId)
            get().handleIncomingConnection(connection)

            // Send join message
            connection.send({
              type: 'join',
              data: get().currentUser,
              timestamp: Date.now(),
              senderId: peerId,
            })

            set({
              connectionStatus: {
                isConnected: true,
                isConnecting: false,
                error: null,
              },
            })

            resolve()
          })

          connection.on('error', (error) => {
            console.error('Connection error:', error)
            set({
              connectionStatus: {
                isConnected: false,
                isConnecting: false,
                error: 'Failed to connect to board',
              },
            })
            reject(error)
          })

        } catch (error) {
          console.error('Failed to connect to peer:', error)
          reject(error)
        }
      })
    },

    // Send message to specific peer
    sendMessage: (message: any, targetPeerId?: string) => {
      const { connections, peerId } = get()
      if (!peerId) return

      const messageWithMetadata = {
        ...message,
        timestamp: Date.now(),
        senderId: peerId,
      }

      if (targetPeerId) {
        const connection = connections.get(targetPeerId)
        if (connection && connection.open) {
          connection.send(messageWithMetadata)
        }
      } else {
        // Send to all connected peers
        get().broadcastMessage(message)
      }
    },

    // Broadcast message to all connected peers
    broadcastMessage: (message: any) => {
      const { connections, peerId } = get()
      if (!peerId) return

      const messageWithMetadata = {
        ...message,
        timestamp: Date.now(),
        senderId: peerId,
      }

      connections.forEach((connection) => {
        if (connection.open) {
          connection.send(messageWithMetadata)
        }
      })
    },

    // Disconnect from all peers
    disconnect: () => {
      const { peer } = get()
      if (peer) {
        peer.disconnect()
        peer.destroy()
      }
      get().cleanup()
    },

    // Set current user as host
    setAsHost: () => {
      const { currentUser, peerId } = get()
      if (currentUser && peerId) {
        set({
          isHost: true,
          hostPeerId: peerId,
          currentUser: {
            ...currentUser,
            isHost: true,
          },
        })
      }
    },

    // Transfer host to another peer
    transferHost: (newHostId: string) => {
      const { currentUser, connectedPeers, peerId } = get()
      if (!currentUser || !peerId) return

      // Send host transfer message
      get().sendMessage({
        type: 'host-transfer',
        data: { newHostId },
      }, newHostId)

      // Update local state
      const newHost = connectedPeers.get(newHostId)
      if (newHost) {
        const updatedPeers = new Map(connectedPeers)
        updatedPeers.set(newHostId, { ...newHost, isHost: true })

        set({
          isHost: false,
          hostPeerId: newHostId,
          currentUser: {
            ...currentUser,
            isHost: false,
          },
          connectedPeers: updatedPeers,
        })
      }
    },

    // Handle incoming peer connections
    handleIncomingConnection: (connection: DataConnection) => {
      const { connections, connectedPeers, peerId } = get()

      // Add to connections map
      const newConnections = new Map(connections)
      newConnections.set(connection.peer, connection)

      set({ connections: newConnections })

      connection.on('data', (data: any) => {
        console.log('Received data from', connection.peer, ':', data)

        switch (data.type) {
          case 'join': {
            // Peer joined - add to connected peers
            const newPeers = new Map(connectedPeers)
            newPeers.set(connection.peer, data.data)
            set({ connectedPeers: newPeers })
            break
          }
          case 'leave': {
            // Peer left - remove from connected peers
            const newPeers = new Map(connectedPeers)
            newPeers.delete(connection.peer)
            set({ connectedPeers: newPeers })
            break
          }
          case 'host-transfer': {
            if (data.data.newHostId === peerId) {
              // We are the new host
              get().setAsHost()
            }
            break
          }
          // Handle other message types here (state updates, etc.)
        }
      })

      connection.on('close', () => {
        console.log('Connection closed with:', connection.peer)
        get().handleConnectionClose(connection.peer)
      })

      connection.on('error', (error) => {
        console.error('Connection error with', connection.peer, ':', error)
        get().handleConnectionClose(connection.peer)
      })
    },

    // Handle connection close
    handleConnectionClose: (peerId: string) => {
      const { connections, connectedPeers } = get()

      // Remove from connections
      const newConnections = new Map(connections)
      newConnections.delete(peerId)

      // Remove from connected peers
      const newPeers = new Map(connectedPeers)
      newPeers.delete(peerId)

      set({
        connections: newConnections,
        connectedPeers: newPeers,
      })

      // TODO: Handle host transfer if the disconnected peer was the host
    },

    // Cleanup all connections and state
    cleanup: () => {
      set({
        peer: null,
        peerId: null,
        isInitialized: false,
        connectionStatus: {
          isConnected: false,
          isConnecting: false,
          error: null,
        },
        currentUser: null,
        connections: new Map(),
        connectedPeers: new Map(),
        isHost: false,
        hostPeerId: null,
      })
    },
  }))
)