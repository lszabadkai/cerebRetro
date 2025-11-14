/*
MIT License

Copyright (c) 2024 Retro Board

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT AND FOREIGN CORRESPONDENTs OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

import * as Y from 'yjs'
import { WebrtcProvider } from 'y-webrtc'

export interface UserAwareness {
  userId: string
  name: string
  color: string
  cursor?: { x: number; y: number }
}

export interface YjsConnection {
  doc: Y.Doc
  provider: WebrtcProvider
  awareness: WebrtcProvider['awareness']
  destroy: () => void
}

/**
 * Creates a Yjs document and WebRTC provider for collaborative editing
 * @param boardId The unique board/room identifier
 * @returns Yjs document, provider, and awareness for real-time collaboration
 */
export function createYDoc(boardId: string): YjsConnection {
  const doc = new Y.Doc()

  console.log('Creating Y.Doc for board:', boardId)

  // Try a simpler WebRTC setup first
  let provider: WebrtcProvider

  try {
    // Use y-webrtc for peer-to-peer sync with a working signaling server
    provider = new WebrtcProvider(`retro-board-${boardId}`, doc, {
      // Use only working signaling servers
      signaling: [
        'wss://demos.yjs.dev/ws'  // Alternative Yjs demo server
      ],

      // Simpler WebRTC configuration
      peerOpts: {
        config: {
          iceServers: [
            { urls: 'stun:stun.l.google.com:19302' }
          ]
        }
      },

      // Add connection timeout
      maxConns: 10,
      filterBcConns: true
    })

    console.log('✅ WebRTC provider created successfully')
  } catch (error) {
    console.error('❌ Failed to create WebRTC provider:', error)
    throw error
  }

  // Set up awareness for presence (cursors, user info)
  const awareness = provider.awareness

  // Add event listeners for debugging
  provider.on('status', (event: any) => {
    console.log('🌐 Provider status:', event.status)
  })

  provider.on('peers', (event: any) => {
    console.log('👥 Connected peers - added:', event.added, 'removed:', event.removed)
    console.log('👥 Total connected peers:', event.added.length)
  })

  // Log when the document updates
  doc.on('update', (update: Uint8Array, origin: any) => {
    console.log('📄 Document updated from:', origin)
  })

  // Add synced event to know when initial sync is complete
  provider.on('synced', (synced: boolean) => {
    console.log('🔄 Provider synced:', synced)
  })

  // Monitor WebRTC connection errors
  provider.on('connection-error', (error: any) => {
    console.error('❌ WebRTC connection error:', error)
  })

  // Log awareness changes
  awareness.on('change', () => {
    console.log('👁️ Awareness changed - users online:', awareness.getStates().size)
  })

  const destroy = () => {
    console.log('Destroying provider and doc')
    provider.destroy()
    doc.destroy()
  }

  return {
    doc,
    provider,
    awareness,
    destroy
  }
}

/**
 * Generate a stable user ID and store it in localStorage
 */
export function getUserId(): string {
  const key = 'retro-user-id'
  let userId = localStorage.getItem(key)

  if (!userId) {
    userId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    localStorage.setItem(key, userId)
  }

  return userId
}

/**
 * Get or set user settings from localStorage
 */
export interface UserSettings {
  name: string
  color: string
  theme: 'system' | 'light' | 'dark'
}

const defaultSettings: UserSettings = {
  name: 'Anonymous',
  color: '#3742fa', // Default blue
  theme: 'system'
}

export function getUserSettings(): UserSettings {
  const key = 'retro-user-settings'
  const stored = localStorage.getItem(key)

  if (stored) {
    try {
      return { ...defaultSettings, ...JSON.parse(stored) }
    } catch (error) {
      console.warn('Failed to parse user settings:', error)
    }
  }

  return defaultSettings
}

export function saveUserSettings(settings: UserSettings): void {
  const key = 'retro-user-settings'
  localStorage.setItem(key, JSON.stringify(settings))
}

/**
 * Update user awareness state for presence features
 */
export function updateUserAwareness(
  awareness: WebrtcProvider['awareness'],
  settings: UserSettings,
  cursor?: { x: number; y: number }
): void {
  const userId = getUserId()

  awareness.setLocalState({
    userId,
    name: settings.name,
    color: settings.color,
    cursor: cursor || null
  })
}