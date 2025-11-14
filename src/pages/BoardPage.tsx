import { useParams, useNavigate } from 'react-router-dom'
import { useEffect, useState, useRef } from 'react'
import { useP2PStore } from '../stores/p2pStore'
import { useBoardStore } from '../stores/boardStore'
import ShareModal from '../components/ShareModal'
import CardItem from '../components/CardItem'
import AddCardForm from '../components/AddCardForm'
import UserPresence from '../components/UserPresence'
import HostControls from '../components/HostControls'
import ExportModal from '../components/ExportModal'
import { createBoardUrl } from '../utils'

export default function BoardPage() {
  const { peerId, boardId } = useParams<{
    peerId: string
    boardId: string
  }>()
  const navigate = useNavigate()

  const [isConnecting, setIsConnecting] = useState(true)
  const [isShareModalOpen, setIsShareModalOpen] = useState(false)
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)
  const [connectionError, setConnectionError] = useState<string | null>(null)
  const [addingToColumn, setAddingToColumn] = useState<string | null>(null)
  const setupInProgress = useRef(false)

  // P2P store
  const {
    initializePeer,
    connectToPeer,
    currentUser,
    isHost
  } = useP2PStore()

  // Board store
  const {
    initializeBoard,
    joinBoard,
    destroyBoard,
    title,
    columns,
    cards,
    settings,
    isInitialized
  } = useBoardStore()

  useEffect(() => {
    const setupBoard = async () => {
      if (!peerId || !boardId) {
        navigate('/')
        return
      }

      // Prevent duplicate setup
      if (setupInProgress.current) {
        return
      }

      try {
        setupInProgress.current = true
        setIsConnecting(true)
        setConnectionError(null)

        // Initialize our peer connection
        const myPeerId = await initializePeer()

        if (myPeerId === peerId) {
          // We are the host - initialize the board
          // TODO: Load template from URL or local storage
          const roomId = `${peerId}-${boardId}`
          // For now, use a default template
          const defaultTemplate = {
            id: 'start-stop-continue',
            name: 'Start, Stop, Continue',
            description: 'Identify actions to start, stop, and continue',
            columns: [
              { id: 'start', title: 'Start Doing', color: '#10b981', order: 0 },
              { id: 'stop', title: 'Stop Doing', color: '#ef4444', order: 1 },
              { id: 'continue', title: 'Continue Doing', color: '#3b82f6', order: 2 }
            ]
          }
          await initializeBoard(roomId, defaultTemplate, true)
        } else {
          // We are joining someone else's board
          await connectToPeer(peerId)
          const roomId = `${peerId}-${boardId}`
          await joinBoard(roomId)
        }

      } catch (error) {
        console.error('Failed to setup board:', error)
        setConnectionError('Failed to connect to the board. The host may be offline.')
      } finally {
        setupInProgress.current = false
        setIsConnecting(false)
      }
    }

    setupBoard()

    // Cleanup when component unmounts
    return () => {
      setupInProgress.current = false
      destroyBoard()
    }
  }, [peerId, boardId, navigate, initializePeer, connectToPeer, initializeBoard, joinBoard, destroyBoard])

  if (isConnecting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Connecting to board...
          </h2>
          <p className="text-gray-600">
            Setting up real-time collaboration
          </p>
        </div>
      </div>
    )
  }

  if (connectionError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Connection Failed
          </h2>
          <p className="text-gray-600 mb-6">
            {connectionError}
          </p>
          <div className="space-x-4">
            <button
              onClick={() => window.location.reload()}
              className="btn-primary"
            >
              Try Again
            </button>
            <button
              onClick={() => navigate('/')}
              className="btn-secondary"
            >
              Create New Board
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-pulse rounded-full h-12 w-12 bg-gray-300 mx-auto mb-4"></div>
          <p className="text-gray-600">Initializing board...</p>
        </div>
      </div>
    )
  }

  const boardUrl = createBoardUrl(peerId!, boardId!)

  // Calculate user vote count
  const getUserVoteCount = (): number => {
    if (!currentUser) return 0
    return cards.reduce((count, card) => {
      return count + (card.votes.includes(currentUser.id) ? 1 : 0)
    }, 0)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-semibold text-gray-900">
                🎯 {title}
              </h1>
              <UserPresence />
            </div>

            <div className="flex items-center space-x-3">
              {isHost && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                  👑 Host
                </span>
              )}
              <button
                onClick={() => setIsExportModalOpen(true)}
                className="btn-secondary"
              >
                Export
              </button>
              <button
                onClick={() => setIsShareModalOpen(true)}
                className="btn-primary"
              >
                Share
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          {/* Board Grid */}
          <div className="flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {columns.map((column) => (
            <div key={column.id} className="bg-white rounded-lg shadow-sm border">
              {/* Column Header */}
              <div
                className="px-4 py-3 border-b text-white font-medium text-center rounded-t-lg"
                style={{ backgroundColor: column.color }}
              >
                {column.title}
              </div>

              {/* Column Content */}
              <div className="p-4 space-y-3 min-h-96">
                {/* Add Card Form or Button */}
                {!settings.isLocked && (
                  addingToColumn === column.id ? (
                    <AddCardForm
                      columnId={column.id}
                      onCancel={() => setAddingToColumn(null)}
                    />
                  ) : (
                    <button
                      onClick={() => setAddingToColumn(column.id)}
                      className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-gray-400 hover:text-gray-600 transition-colors"
                    >
                      + Add Card
                    </button>
                  )
                )}

                {/* Cards */}
                {cards
                  .filter(card => card.columnId === column.id)
                  .sort((a, b) => {
                    // Sort by votes (descending) if voting is enabled, otherwise by creation time
                    if (settings.votingEnabled) {
                      return b.votes.length - a.votes.length || b.createdAt - a.createdAt
                    }
                    return b.createdAt - a.createdAt
                  })
                  .map(card => (
                    <CardItem
                      key={card.id}
                      card={card}
                      canEdit={!settings.isLocked}
                      canVote={settings.votingEnabled && !settings.isLocked}
                      userVoteCount={getUserVoteCount()}
                      maxVotesPerCard={settings.maxVotesPerCard}
                    />
                  ))}
              </div>
            </div>
          ))}
            </div>
          </div>

          {/* Sidebar (Host Controls) */}
          {isHost && (
            <div className="w-80 shrink-0">
              <HostControls />
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        boardUrl={boardUrl}
        boardTitle={title}
      />

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
      />
    </div>
  )
}