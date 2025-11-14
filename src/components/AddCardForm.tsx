import { useState } from 'react'
import { useBoardStore } from '../stores/boardStore'
import { useP2PStore } from '../stores/p2pStore'
import { sanitizeCardContent, validateCardContent } from '../utils'

interface AddCardFormProps {
  columnId: string
  onCancel?: () => void
}

export default function AddCardForm({ columnId, onCancel }: AddCardFormProps) {
  const [content, setContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { addCard } = useBoardStore()
  const { currentUser } = useP2PStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!currentUser || !validateCardContent(content)) {
      return
    }

    setIsSubmitting(true)

    try {
      const sanitizedContent = sanitizeCardContent(content)
      addCard(columnId, sanitizedContent, currentUser)

      // Reset form
      setContent('')
      if (onCancel) {
        onCancel()
      }
    } catch (error) {
      console.error('Failed to add card:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    setContent('')
    if (onCancel) {
      onCancel()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="What would you like to share?"
        className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        rows={3}
        maxLength={500}
        autoFocus
      />

      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">
          {content.length}/500 characters
        </span>

        <div className="flex space-x-2">
          <button
            type="button"
            onClick={handleCancel}
            className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!validateCardContent(content) || isSubmitting}
            className="px-4 py-1 text-sm bg-primary-600 text-white rounded hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Adding...' : 'Add Card'}
          </button>
        </div>
      </div>
    </form>
  )
}