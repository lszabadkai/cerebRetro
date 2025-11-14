import { useState } from 'react'
import { useBoardStore } from '../stores/boardStore'
import { useP2PStore } from '../stores/p2pStore'

interface HostControlsProps {
  className?: string
}

export default function HostControls({ className = '' }: HostControlsProps) {
  const [showConfirm, setShowConfirm] = useState<string | null>(null)

  const {
    settings,
    toggleVoting,
    lockBoard,
    clearAllCards,
    updateSettings,
    cards
  } = useBoardStore()

  const { isHost } = useP2PStore()

  if (!isHost) {
    return null
  }

  const handleToggleVoting = () => {
    toggleVoting()
  }

  const handleLockBoard = () => {
    lockBoard(!settings.isLocked)
  }

  const handleClearCards = () => {
    if (showConfirm === 'clear') {
      clearAllCards()
      setShowConfirm(null)
    } else {
      setShowConfirm('clear')
      setTimeout(() => setShowConfirm(null), 3000) // Auto-cancel after 3 seconds
    }
  }

  const handleVotingSettingsChange = (key: 'votesPerUser' | 'maxVotesPerCard', value: number) => {
    updateSettings({ [key]: value })
  }

  const totalCards = cards.length
  const votesPerUser = settings.votesPerUser
  const maxVotesPerCard = settings.maxVotesPerCard

  return (
    <div className={`bg-white border border-gray-200 rounded-lg p-4 ${className}`}>
      <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
        👑 Host Controls
      </h3>

      <div className="space-y-4">
        {/* Voting Controls */}
        <div className="border-b border-gray-200 pb-4">
          <h4 className="font-medium text-gray-700 mb-2">Voting</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Enable voting</span>
              <button
                onClick={handleToggleVoting}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.votingEnabled
                    ? 'bg-primary-600'
                    : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.votingEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {settings.votingEnabled && (
              <>
                <div className="flex items-center justify-between">
                  <label className="text-sm text-gray-600">
                    Votes per user
                  </label>
                  <select
                    value={votesPerUser}
                    onChange={(e) => handleVotingSettingsChange('votesPerUser', Number(e.target.value))}
                    className="text-sm border border-gray-300 rounded px-2 py-1"
                  >
                    {[3, 5, 7, 10, 15].map(num => (
                      <option key={num} value={num}>{num}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <label className="text-sm text-gray-600">
                    Max votes per card
                  </label>
                  <select
                    value={maxVotesPerCard}
                    onChange={(e) => handleVotingSettingsChange('maxVotesPerCard', Number(e.target.value))}
                    className="text-sm border border-gray-300 rounded px-2 py-1"
                  >
                    {[1, 2, 3, 5].map(num => (
                      <option key={num} value={num}>{num}</option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Board Controls */}
        <div className="border-b border-gray-200 pb-4">
          <h4 className="font-medium text-gray-700 mb-2">Board Controls</h4>
          <div className="space-y-3">
            <button
              onClick={handleLockBoard}
              className={`w-full flex items-center justify-center space-x-2 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                settings.isLocked
                  ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span>{settings.isLocked ? '🔓' : '🔒'}</span>
              <span>{settings.isLocked ? 'Unlock Board' : 'Lock Board'}</span>
            </button>

            <div className="text-xs text-gray-500">
              {settings.isLocked ? 'Board is locked - no new cards can be added' : 'Board is unlocked - anyone can add cards'}
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div>
          <h4 className="font-medium text-red-700 mb-2">Danger Zone</h4>
          <div className="space-y-3">
            {showConfirm === 'clear' ? (
              <div className="space-y-2">
                <p className="text-sm text-red-600">
                  Are you sure you want to clear all {totalCards} cards? This cannot be undone.
                </p>
                <div className="flex space-x-2">
                  <button
                    onClick={handleClearCards}
                    className="flex-1 bg-red-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-red-700"
                  >
                    Yes, Clear All
                  </button>
                  <button
                    onClick={() => setShowConfirm(null)}
                    className="flex-1 bg-gray-200 text-gray-700 py-2 px-3 rounded-lg text-sm font-medium hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={handleClearCards}
                disabled={totalCards === 0}
                className="w-full flex items-center justify-center space-x-2 py-2 px-3 rounded-lg text-sm font-medium transition-colors bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>🗑️</span>
                <span>Clear All Cards ({totalCards})</span>
              </button>
            )}
          </div>
        </div>

        {/* Board Stats */}
        <div className="pt-4 border-t border-gray-200">
          <h4 className="font-medium text-gray-700 mb-2">Board Stats</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary-600">{totalCards}</div>
              <div className="text-gray-600">Total Cards</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {cards.reduce((sum, card) => sum + card.votes.length, 0)}
              </div>
              <div className="text-gray-600">Total Votes</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}