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

import { useEffect, useRef, useState, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import {
  Tldraw,
  Editor,
  useEditor,
  TLComponents,
  createShapeId,
  getSnapshot,
  loadSnapshot,
} from '@tldraw/tldraw'
import '@tldraw/tldraw/tldraw.css'

import { createYDoc, getUserSettings, saveUserSettings, updateUserAwareness, UserSettings } from '../realtime/yjs'
import { YjsTLStoreBinding, createYjsBinding } from '../realtime/binding'
import { seedRetroLanes } from '../retroContent'
import { PresenceBar } from '../components/PresenceBar'
import { SettingsDialog } from '../components/SettingsDialog'
import { InviteDialog } from '../components/InviteDialog'
import { LiveCursors } from '../components/LiveCursors'

// Pastel colors for sticky notes
const STICKY_COLORS = ['yellow', 'orange', 'red', 'violet', 'blue', 'light-blue', 'green']

/**
 * Helper function to create a sticky note at specified coordinates
 */
function createStickyAtPosition(editor: Editor, x: number, y: number) {
  const color = STICKY_COLORS[Math.floor(Math.random() * STICKY_COLORS.length)]
  const stickyId = createShapeId()

  editor.createShape({
    id: stickyId,
    type: 'note',
    x: x - 75,
    y: y - 75,
    props: {
      text: 'Double-click to edit',
      color: color,
      size: 's',
    },
  })

  editor.setSelectedShapes([stickyId])
  return stickyId
}

/**
 * Hook for handling keyboard shortcuts
 */
function useKeyboardShortcuts(editor: Editor | null, toggleHelp?: () => void) {
  useEffect(() => {
    if (!editor) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }

      switch (e.key.toLowerCase()) {
        case 's':
          e.preventDefault()
          const viewport = editor.getViewportPageBounds()
          const centerX = viewport.x + viewport.w / 2
          const centerY = viewport.y + viewport.h / 2
          createStickyAtPosition(editor, centerX, centerY)
          break

        case 'delete':
        case 'backspace':
          e.preventDefault()
          const selectedShapes = editor.getSelectedShapeIds()
          if (selectedShapes.length > 0) {
            editor.deleteShapes(selectedShapes)
          }
          break

        case 'escape':
          e.preventDefault()
          editor.setSelectedShapes([])
          break

        case '?':
        case '/':
          if (toggleHelp) {
            e.preventDefault()
            toggleHelp()
          }
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [editor, toggleHelp])
}

/**
 * Hook for handling double-click to create sticky notes
 */
function useDoubleClickToCreate(editor: Editor | null) {
  useEffect(() => {
    if (!editor) return

    const handleDoubleClick = (e: MouseEvent) => {
      const canvas = editor.getContainer()
      if (!canvas) return

      const point = editor.screenToPage({ x: e.clientX, y: e.clientY })
      const shapeAtPoint = editor.getShapeAtPoint(point)

      if (!shapeAtPoint) {
        createStickyAtPosition(editor, point.x, point.y)
      }
    }

    const canvas = editor.getContainer()
    if (canvas) {
      canvas.addEventListener('dblclick', handleDoubleClick)
      return () => canvas.removeEventListener('dblclick', handleDoubleClick)
    }
  }, [editor])
}

/**
 * Hook for tracking cursor position and updating awareness
 */
function useCursorTracking(editor: Editor | null, awareness: any, settings: UserSettings) {
  useEffect(() => {
    if (!editor || !awareness) return

    let lastUpdate = 0
    const throttleMs = 100 // Throttle cursor updates to 10fps

    const handlePointerMove = (e: PointerEvent) => {
      const now = Date.now()
      if (now - lastUpdate < throttleMs) return

      lastUpdate = now

      try {
        const point = editor.screenToPage({ x: e.clientX, y: e.clientY })
        updateUserAwareness(awareness, settings, { x: point.x, y: point.y })
      } catch (error) {
        // Ignore errors from coordinate transformation
      }
    }

    const canvas = editor.getContainer()
    if (canvas) {
      canvas.addEventListener('pointermove', handlePointerMove)
      return () => canvas.removeEventListener('pointermove', handlePointerMove)
    }
  }, [editor, awareness, settings])
}

/**
 * Hook for local persistence as backup
 */
function useLocalPersistence(editor: Editor | null, boardId: string, binding: YjsTLStoreBinding | null) {
  const isInitialLoad = useRef(true)

  useEffect(() => {
    if (!editor || !binding) return

    const storageKey = `retro-board-v1:${boardId}`

    // Load from localStorage if shared document is empty
    if (isInitialLoad.current) {
      isInitialLoad.current = false

      if (binding.isEmpty()) {
        const savedState = localStorage.getItem(storageKey)
        if (savedState) {
          try {
            const snapshot = JSON.parse(savedState)
            loadSnapshot(editor.store, snapshot)
          } catch (error) {
            console.warn('Failed to load saved state:', error)
            seedRetroLanes(editor)
          }
        } else {
          seedRetroLanes(editor)
        }
      }
      return
    }

    // Save to localStorage on changes (debounced)
    let timeoutId: number
    const handleChange = () => {
      clearTimeout(timeoutId)
      timeoutId = window.setTimeout(() => {
        const snapshot = getSnapshot(editor.store)
        localStorage.setItem(storageKey, JSON.stringify(snapshot))
      }, 500)
    }

    const unsubscribe = editor.store.listen(handleChange)
    return () => {
      unsubscribe()
      clearTimeout(timeoutId)
    }
  }, [editor, boardId, binding])
}

/**
 * Custom components to hide default UI elements
 */
const components: TLComponents = {
  Toolbar: null,
}

/**
 * Help overlay component
 */
function HelpOverlay({ visible, onDismiss }: { visible: boolean, onDismiss: () => void }) {
  if (!visible) return null

  return (
    <div className="help-overlay" onClick={onDismiss}>
      <div className="help-content" onClick={e => e.stopPropagation()}>
        <h3>Retro Board Shortcuts</h3>
        <div className="help-shortcuts">
          <div><kbd>Double-click</kbd> Create sticky at cursor</div>
          <div><kbd>S</kbd> Create sticky at center</div>
          <div><kbd>Delete</kbd> Delete selected items</div>
          <div><kbd>Esc</kbd> Clear selection</div>
          <div><kbd>?</kbd> Toggle this help</div>
        </div>
        <p className="help-dismiss">Click anywhere to dismiss</p>
      </div>
    </div>
  )
}

/**
 * Inner component with editor access and collaborative features
 */
function BoardInner({ boardId }: { boardId: string }) {
  const editor = useEditor()
  const [showHelp, setShowHelp] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showInvite, setShowInvite] = useState(false)
  const [settings, setSettings] = useState<UserSettings>(getUserSettings())
  const [yjsConnection, setYjsConnection] = useState<any>(null)
  const [binding, setBinding] = useState<YjsTLStoreBinding | null>(null)

  const toggleHelp = useCallback(() => setShowHelp(prev => !prev), [])

  // Initialize Yjs connection
  useEffect(() => {
    if (!editor) return

    console.log('Initializing Yjs connection for board:', boardId)

    const connection = createYDoc(boardId)
    setYjsConnection(connection)

    // Create the binding between tldraw and Yjs
    const newBinding = createYjsBinding(editor, connection.doc)
    setBinding(newBinding)

    // Set initial user awareness
    updateUserAwareness(connection.awareness, settings)

    // Wait a bit for the provider to connect before checking if we need to seed
    const seedTimeout = setTimeout(() => {
      if (newBinding.isEmpty()) {
        console.log('Seeding empty board with retro lanes')
        seedRetroLanes(editor)
      } else {
        console.log('Board already has', newBinding.size(), 'records')
      }
    }, 1000) // Wait 1 second for potential sync

    return () => {
      clearTimeout(seedTimeout)
      newBinding.destroy()
      connection.destroy()
    }
  }, [editor, boardId, settings])

  // Update awareness when settings change
  useEffect(() => {
    if (yjsConnection) {
      updateUserAwareness(yjsConnection.awareness, settings)
    }
  }, [yjsConnection, settings])

  // Apply theme
  useEffect(() => {
    const root = document.documentElement
    if (settings.theme === 'dark') {
      root.classList.add('dark')
    } else if (settings.theme === 'light') {
      root.classList.remove('dark')
    } else {
      // System theme
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      if (prefersDark) {
        root.classList.add('dark')
      } else {
        root.classList.remove('dark')
      }
    }
  }, [settings.theme])

  // Use our custom hooks
  useKeyboardShortcuts(editor, toggleHelp)
  useDoubleClickToCreate(editor)
  useCursorTracking(editor, yjsConnection?.awareness, settings)
  useLocalPersistence(editor, boardId, binding)

  const handleSettingsSave = (newSettings: UserSettings) => {
    setSettings(newSettings)
    saveUserSettings(newSettings)
  }

  return (
    <>
      {yjsConnection && (
        <>
          <PresenceBar
            awareness={yjsConnection.awareness}
            provider={yjsConnection.provider}
            onSettingsClick={() => setShowSettings(true)}
            onInviteClick={() => setShowInvite(true)}
          />
          <LiveCursors awareness={yjsConnection.awareness} />
        </>
      )}

      <HelpOverlay visible={showHelp} onDismiss={() => setShowHelp(false)} />

      <SettingsDialog
        visible={showSettings}
        settings={settings}
        onSave={handleSettingsSave}
        onClose={() => setShowSettings(false)}
      />

      <InviteDialog
        visible={showInvite}
        boardId={boardId}
        onClose={() => setShowInvite(false)}
      />
    </>
  )
}

/**
 * Main Board component
 */
export function Board() {
  const { id } = useParams<{ id: string }>()

  if (!id) {
    return (
      <div className="error-page">
        <h1>Invalid Session</h1>
        <p>No board ID provided.</p>
      </div>
    )
  }

  const handleMount = useCallback((_editor: Editor) => {
    // Setup handled in BoardInner
  }, [])

  return (
    <div className="board-page">
      <Tldraw
        onMount={handleMount}
        components={components}
        autoFocus
      >
        <BoardInner boardId={id} />
      </Tldraw>
    </div>
  )
}