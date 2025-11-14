import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Template } from '../types'
import { parseBoardUrl, generateBoardId } from '../utils'
import { useP2PStore } from '../stores/p2pStore'
import { useBoardStore } from '../stores/boardStore'
import TemplateSelectionModal from '../components/TemplateSelectionModal'

export default function HomePage() {
  const [boardLink, setBoardLink] = useState('')
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const navigate = useNavigate()

  const initializePeer = useP2PStore(state => state.initializePeer)
  const setAsHost = useP2PStore(state => state.setAsHost)
  const initializeBoard = useBoardStore(state => state.initializeBoard)

  const handleCreateBoard = () => {
    setIsTemplateModalOpen(true)
  }

  const handleSelectTemplate = async (template: Template) => {
    setIsTemplateModalOpen(false)
    setIsCreating(true)

    try {
      // Initialize P2P connection
      const peerId = await initializePeer()

      // Set as host
      setAsHost()

      // Generate board ID and create room
      const boardId = generateBoardId(template.id)
      const roomId = `${peerId}-${boardId}`

      // Initialize board with template
      await initializeBoard(roomId, template, true)

      // Navigate to board
      navigate(`/board/${peerId}/${boardId}`)
    } catch (error) {
      console.error('Failed to create board:', error)
      alert('Failed to create board. Please try again.')
    } finally {
      setIsCreating(false)
    }
  }

  const handleJoinBoard = () => {
    if (boardLink.trim()) {
      const parsed = parseBoardUrl(boardLink.trim())
      if (parsed) {
        navigate(`/board/${parsed.peerId}/${parsed.boardId}`)
      } else {
        alert('Invalid board link format. Please check the URL and try again.')
      }
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🎯 CerebRetro
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Privacy-First Team Retrospectives
          </p>

          <div className="space-y-4">
            <div className="text-sm text-gray-500">
              ✓ 100% Free Forever<br />
              ✓ No Data Stored<br />
              ✓ Peer-to-Peer
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <button
            onClick={handleCreateBoard}
            disabled={isCreating}
            className="w-full btn-primary py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isCreating ? 'Creating Board...' : 'Create New Board'}
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gray-50 text-gray-500">Or enter board link:</span>
            </div>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              placeholder="https://cerebretro.app/#/abc123/board-name"
              value={boardLink}
              onChange={(e) => setBoardLink(e.target.value)}
              className="input"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleJoinBoard()
                }
              }}
            />
            <button
              onClick={handleJoinBoard}
              disabled={!boardLink.trim()}
              className="w-full btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Join Board
            </button>
          </div>
        </div>

        {/* Template Selection Modal */}
        <TemplateSelectionModal
          isOpen={isTemplateModalOpen}
          onClose={() => setIsTemplateModalOpen(false)}
          onSelectTemplate={handleSelectTemplate}
        />
      </div>
    </div>
  )
}