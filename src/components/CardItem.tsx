import { useState } from 'react'
import { Card, ReactionType } from '../types'
import { useBoardStore } from '../stores/boardStore'
import { useP2PStore } from '../stores/p2pStore'

interface CardItemProps {
  card: Card
  canEdit: boolean
  canVote: boolean
  userVoteCount: number
  maxVotesPerCard: number
}

export default function CardItem({
  card,
  canEdit,
  canVote,
  maxVotesPerCard
}: CardItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editContent, setEditContent] = useState(card.content)

  const { updateCard, deleteCard, voteCard, unvoteCard, toggleReaction } = useBoardStore()
  const { currentUser } = useP2PStore()

  if (!currentUser) return null

  const hasVoted = card.votes.includes(currentUser.id)
  const canVoteOnCard = canVote && (!hasVoted || card.votes.length < maxVotesPerCard)
  const isAuthor = card.author.id === currentUser.id

  const handleSave = () => {
    if (editContent.trim() && editContent !== card.content) {
      updateCard(card.id, { content: editContent.trim() })
    }
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditContent(card.content)
    setIsEditing(false)
  }

  const handleVote = () => {
    if (hasVoted) {
      unvoteCard(card.id, currentUser.id)
    } else {
      voteCard(card.id, currentUser.id)
    }
  }

  const handleReaction = (reaction: ReactionType) => {
    toggleReaction(card.id, currentUser.id, reaction)
  }

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this card?')) {
      deleteCard(card.id)
    }
  }

  return (
    <div className="group bg-yellow-100 border border-yellow-200 rounded-lg p-3 hover:shadow-md transition-shadow">
      {/* Card Content */}
      {isEditing ? (
        <div className="space-y-2">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
            rows={3}
            maxLength={500}
            autoFocus
          />
          <div className="flex justify-end space-x-2">
            <button
              onClick={handleCancel}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-3 py-1 text-sm bg-primary-600 text-white rounded hover:bg-primary-700"
              disabled={!editContent.trim()}
            >
              Save
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between mb-2">
            <p className="text-sm text-gray-900 flex-1">{card.content}</p>

            {/* Card Actions */}
            {(isAuthor && canEdit) && (
              <div className="opacity-0 group-hover:opacity-100 transition-opacity ml-2 space-x-1">
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-1 text-gray-400 hover:text-gray-600"
                  title="Edit card"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button
                  onClick={handleDelete}
                  className="p-1 text-gray-400 hover:text-red-600"
                  title="Delete card"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            )}
          </div>

          {/* Reactions */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <ReactionButton
                emoji="❤️"
                count={card.reactions.heart.length}
                active={card.reactions.heart.includes(currentUser.id)}
                onClick={() => handleReaction('heart')}
              />
              <ReactionButton
                emoji="👍"
                count={card.reactions.thumbsup.length}
                active={card.reactions.thumbsup.includes(currentUser.id)}
                onClick={() => handleReaction('thumbsup')}
              />
              <ReactionButton
                emoji="💡"
                count={card.reactions.lightbulb.length}
                active={card.reactions.lightbulb.includes(currentUser.id)}
                onClick={() => handleReaction('lightbulb')}
              />
            </div>

            {/* Vote Button */}
            {canVote && (
              <button
                onClick={handleVote}
                disabled={!canVoteOnCard && !hasVoted}
                className={`flex items-center space-x-1 px-2 py-1 rounded text-sm transition-colors ${
                  hasVoted
                    ? 'bg-primary-100 text-primary-700 hover:bg-primary-50'
                    : canVoteOnCard
                    ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    : 'bg-gray-50 text-gray-400 cursor-not-allowed'
                }`}
              >
                <span>{hasVoted ? '🔵' : '⚪'}</span>
                <span>{card.votes.length}</span>
              </button>
            )}
          </div>

          {/* Card Footer */}
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-1">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: card.author.color }}
              />
              <span>{card.author.name}</span>
            </div>

            {card.votes.length > 0 && !canVote && (
              <span className="flex items-center space-x-1">
                <span>🔵</span>
                <span>{card.votes.length}</span>
              </span>
            )}
          </div>
        </>
      )}
    </div>
  )
}

interface ReactionButtonProps {
  emoji: string
  count: number
  active: boolean
  onClick: () => void
}

function ReactionButton({ emoji, count, active, onClick }: ReactionButtonProps) {
  if (count === 0 && !active) return null

  return (
    <button
      onClick={onClick}
      className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs transition-colors ${
        active
          ? 'bg-blue-100 text-blue-700'
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
      }`}
    >
      <span>{emoji}</span>
      {count > 0 && <span>{count}</span>}
    </button>
  )
}