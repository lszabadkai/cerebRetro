import { useState } from 'react'
import { useBoardStore } from '../stores/boardStore'
import { exportToCSV, exportToJSON, copyMarkdownToClipboard } from '../utils/export'

interface ExportModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function ExportModal({ isOpen, onClose }: ExportModalProps) {
  const [isExporting, setIsExporting] = useState(false)
  const [exportStatus, setExportStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const {
    boardId,
    templateId,
    title,
    columns,
    cards,
    settings
  } = useBoardStore()

  if (!isOpen) return null

  const boardState = {
    boardId,
    templateId,
    title,
    columns,
    cards,
    users: new Map(), // Not needed for export
    settings,
    host: '' // Not needed for export
  }

  const handleExport = async (format: 'csv' | 'json' | 'markdown') => {
    setIsExporting(true)
    setExportStatus(null)

    try {
      switch (format) {
        case 'csv':
          exportToCSV(boardState)
          setExportStatus({ type: 'success', message: 'CSV file downloaded successfully' })
          break
        case 'json':
          exportToJSON(boardState)
          setExportStatus({ type: 'success', message: 'JSON file downloaded successfully' })
          break
        case 'markdown':
          await copyMarkdownToClipboard(boardState)
          setExportStatus({ type: 'success', message: 'Markdown copied to clipboard' })
          break
      }

      setTimeout(() => setExportStatus(null), 3000)
    } catch (error) {
      console.error('Export failed:', error)
      setExportStatus({ type: 'error', message: 'Export failed. Please try again.' })
      setTimeout(() => setExportStatus(null), 3000)
    } finally {
      setIsExporting(false)
    }
  }

  const totalCards = cards.length
  const totalVotes = cards.reduce((sum, card) => sum + card.votes.length, 0)

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div
          className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
          onClick={onClose}
        />

        {/* Modal panel */}
        <div className="inline-block w-full max-w-md p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-lg">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Export Board</h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Board Summary */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">{title}</h3>
            <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
              <div>📝 {totalCards} cards</div>
              <div>🗳️ {totalVotes} votes</div>
              <div>📊 {columns.length} columns</div>
              <div>⚙️ {settings.votingEnabled ? 'Voting enabled' : 'Voting disabled'}</div>
            </div>
          </div>

          {/* Export Options */}
          <div className="space-y-4 mb-6">
            {/* CSV Export */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-1">CSV Spreadsheet</h4>
                  <p className="text-sm text-gray-600">
                    Download as CSV for Excel, Google Sheets, or other spreadsheet tools
                  </p>
                </div>
                <button
                  onClick={() => handleExport('csv')}
                  disabled={isExporting || totalCards === 0}
                  className="ml-3 btn-primary disabled:opacity-50"
                >
                  📊 CSV
                </button>
              </div>
            </div>

            {/* JSON Export */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-1">JSON Data</h4>
                  <p className="text-sm text-gray-600">
                    Full board data in JSON format for developers or import later
                  </p>
                </div>
                <button
                  onClick={() => handleExport('json')}
                  disabled={isExporting || totalCards === 0}
                  className="ml-3 btn-secondary disabled:opacity-50"
                >
                  📄 JSON
                </button>
              </div>
            </div>

            {/* Markdown Export */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-1">Markdown Text</h4>
                  <p className="text-sm text-gray-600">
                    Copy formatted text for Slack, Notion, or documentation
                  </p>
                </div>
                <button
                  onClick={() => handleExport('markdown')}
                  disabled={isExporting || totalCards === 0}
                  className="ml-3 btn-secondary disabled:opacity-50"
                >
                  📋 Copy
                </button>
              </div>
            </div>
          </div>

          {/* Status Message */}
          {exportStatus && (
            <div className={`mb-4 p-3 rounded-lg ${
              exportStatus.type === 'success'
                ? 'bg-green-50 border border-green-200 text-green-700'
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}>
              <div className="flex items-center">
                <span className="mr-2">
                  {exportStatus.type === 'success' ? '✅' : '❌'}
                </span>
                <span className="text-sm">{exportStatus.message}</span>
              </div>
            </div>
          )}

          {/* Loading State */}
          {isExporting && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center text-blue-700">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-700 mr-2"></div>
                <span className="text-sm">Exporting...</span>
              </div>
            </div>
          )}

          {/* Empty State */}
          {totalCards === 0 && (
            <div className="text-center py-4 text-gray-500">
              <p className="text-sm">No cards to export yet.</p>
              <p className="text-sm">Add some cards to your board first!</p>
            </div>
          )}

          {/* Footer */}
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="btn-secondary"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}