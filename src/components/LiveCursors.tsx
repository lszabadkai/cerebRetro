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
import { UserAwareness, getUserId } from '../realtime/yjs'

interface LiveCursorsProps {
  awareness: WebrtcProvider['awareness']
}

interface CursorData extends UserAwareness {
  clientId: number
  lastSeen: number
}

export function LiveCursors({ awareness }: LiveCursorsProps) {
  const [cursors, setCursors] = useState<Map<number, CursorData>>(new Map())
  const currentUserId = getUserId()

  useEffect(() => {
    const updateCursors = () => {
      const newCursors = new Map<number, CursorData>()
      const now = Date.now()

      awareness.getStates().forEach((state, clientId) => {
        // Skip our own cursor
        if (state?.userId === currentUserId) return

        // Only show cursors with valid position data
        if (
          state &&
          typeof state === 'object' &&
          'cursor' in state &&
          state.cursor &&
          typeof state.cursor === 'object' &&
          'x' in state.cursor &&
          'y' in state.cursor
        ) {
          newCursors.set(clientId, {
            ...(state as UserAwareness),
            clientId,
            lastSeen: now
          })
        }
      })

      // Filter out stale cursors (older than 10 seconds)
      setCursors(() => {
        const filtered = new Map<number, CursorData>()

        newCursors.forEach((cursor, clientId) => {
          if (now - cursor.lastSeen < 10000) {
            filtered.set(clientId, cursor)
          }
        })

        return filtered
      })
    }

    // Initial update
    updateCursors()

    // Listen for awareness changes
    awareness.on('change', updateCursors)

    // Clean up stale cursors periodically
    const cleanupInterval = setInterval(() => {
      setCursors(prevCursors => {
        const now = Date.now()
        const filtered = new Map<number, CursorData>()

        prevCursors.forEach((cursor, clientId) => {
          if (now - cursor.lastSeen < 10000) {
            filtered.set(clientId, cursor)
          }
        })

        return filtered
      })
    }, 5000)

    return () => {
      awareness.off('change', updateCursors)
      clearInterval(cleanupInterval)
    }
  }, [awareness, currentUserId])

  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map(part => part.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('')
  }

  return (
    <div className="live-cursors">
      {Array.from(cursors.values()).map(cursor => {
        if (!cursor.cursor) return null

        return (
          <div
            key={cursor.clientId}
            className="cursor"
            style={{
              left: cursor.cursor.x,
              top: cursor.cursor.y,
              transform: 'translate(-2px, -2px)'
            }}
          >
            {/* Cursor pointer */}
            <div
              className="cursor-pointer"
              style={{ backgroundColor: cursor.color }}
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                <path d="M0 0L0 8L3 5L5 7L7 5L5 3L8 0L0 0Z" />
              </svg>
            </div>

            {/* User label */}
            <div
              className="cursor-label"
              style={{
                backgroundColor: cursor.color,
                color: getContrastColor(cursor.color)
              }}
            >
              <div className="cursor-avatar">
                {getInitials(cursor.name)}
              </div>
              <span className="cursor-name">{cursor.name}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/**
 * Get a contrasting text color (black or white) for a given background color
 */
function getContrastColor(backgroundColor: string): string {
  // Remove # if present
  const hex = backgroundColor.replace('#', '')

  // Convert to RGB
  const r = parseInt(hex.substr(0, 2), 16)
  const g = parseInt(hex.substr(2, 2), 16)
  const b = parseInt(hex.substr(4, 2), 16)

  // Calculate relative luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255

  // Return black for light colors, white for dark colors
  return luminance > 0.5 ? '#000000' : '#ffffff'
}