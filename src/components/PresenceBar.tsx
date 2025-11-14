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
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

import { useEffect, useState } from 'react'
import { WebrtcProvider } from 'y-webrtc'
import { UserAwareness } from '../realtime/yjs'

interface PresenceBarProps {
  awareness: WebrtcProvider['awareness']
  provider?: WebrtcProvider
  onSettingsClick: () => void
  onInviteClick: () => void
}

export function PresenceBar({ awareness, provider, onSettingsClick, onInviteClick }: PresenceBarProps) {
  const [users, setUsers] = useState<Map<number, UserAwareness>>(new Map())
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting')

  useEffect(() => {
    const updateUsers = () => {
      const awarenessStates = new Map<number, UserAwareness>()
      awareness.getStates().forEach((state, clientId) => {
        if (state && typeof state === 'object' && 'userId' in state) {
          awarenessStates.set(clientId, state as UserAwareness)
        }
      })
      setUsers(awarenessStates)
    }

    // Initial load
    updateUsers()

    // Listen for awareness changes
    awareness.on('change', updateUsers)

    return () => {
      awareness.off('change', updateUsers)
    }
  }, [awareness])

  // Monitor connection status
  useEffect(() => {
    if (!provider) return

    const handleStatus = (event: any) => {
      setConnectionStatus(event.status === 'connected' ? 'connected' : 'connecting')
    }

    const handlePeers = (event: any) => {
      if (event.added.length > 0) {
        setConnectionStatus('connected')
      } else if (event.added.length === 0 && event.removed.length > 0) {
        setConnectionStatus('disconnected')
      }
    }

    provider.on('status', handleStatus)
    provider.on('peers', handlePeers)

    return () => {
      provider.off('status', handleStatus)
      provider.off('peers', handlePeers)
    }
  }, [provider])

  const userList = Array.from(users.values())
  const connectedCount = userList.length

  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map(part => part.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('')
  }

  return (
    <div className="presence-bar">
      <div className="presence-users">
        <div className="connection-status">
          <span className={`status-indicator ${connectionStatus}`}></span>
          <span className="online-count">
            {connectedCount} online {connectionStatus === 'connecting' ? '(connecting...)' : ''}
          </span>
        </div>

        <div className="user-avatars">
          {userList.slice(0, 8).map((user) => (
            <div
              key={user.userId}
              className="user-avatar"
              style={{ backgroundColor: user.color }}
              title={user.name}
              aria-label={`${user.name} is online`}
            >
              {getInitials(user.name)}
            </div>
          ))}

          {connectedCount > 8 && (
            <div className="user-avatar overflow-indicator">
              +{connectedCount - 8}
            </div>
          )}
        </div>
      </div>

      <div className="presence-actions">
        <button
          className="presence-button"
          onClick={onInviteClick}
          aria-label="Invite others to session"
          title="Invite"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM4.5 4.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0zM8 8.5c-2.5 0-4.5 2-4.5 4.5v1h9v-1c0-2.5-2-4.5-4.5-4.5zM2.5 13v-1c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5v1h-11zM12.5 2.5V1h1v1.5H15v1h-1.5V5h-1V3.5H11v-1h1.5z"/>
          </svg>
          Invite
        </button>

        <button
          className="presence-button"
          onClick={onSettingsClick}
          aria-label="Open user settings"
          title="Settings"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M9.405 1.05c-.413-1.4-2.397-1.4-2.81 0l-.1.34a1.464 1.464 0 0 1-2.105.872l-.31-.17c-1.283-.698-2.686.705-1.987 1.987l.169.311c.446.82.023 1.841-.872 2.105l-.34.1c-1.4.413-1.4 2.397 0 2.81l.34.1a1.464 1.464 0 0 1 .872 2.105l-.17.31c-.698 1.283.705 2.686 1.987 1.987l.311-.169a1.464 1.464 0 0 1 2.105.872l.1.34c.413 1.4 2.397 1.4 2.81 0l.1-.34a1.464 1.464 0 0 1 2.105-.872l.31.17c1.283.698 2.686-.705 1.987-1.987l-.169-.311a1.464 1.464 0 0 1 .872-2.105l.34-.1c1.4-.413 1.4-2.397 0-2.81l-.34-.1a1.464 1.464 0 0 1-.872-2.105l.17-.31c.698-1.283-.705-2.686-1.987-1.987l-.311.169a1.464 1.464 0 0 1-2.105-.872l-.1-.34zM8 10.93a2.929 2.929 0 1 1 0-5.86 2.929 2.929 0 0 1 0 5.858z"/>
          </svg>
          Settings
        </button>
      </div>
    </div>
  )
}