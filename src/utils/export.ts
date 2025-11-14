import { saveAs } from 'file-saver'
import { BoardState, ExportData, Card } from '../types'
import { formatTimestamp } from './index'

// CSV Export
export const exportToCSV = (boardState: BoardState): void => {
  try {
    const headers = ['Column', 'Card Text', 'Author', 'Votes', 'Hearts', 'Thumbs Up', 'Ideas']
    const rows = [headers.join(',')]

    // Sort cards by column order and votes (descending)
    const sortedCards = [...boardState.cards].sort((a, b) => {
      const columnA = boardState.columns.find(col => col.id === a.columnId)
      const columnB = boardState.columns.find(col => col.id === b.columnId)

      if (columnA && columnB && columnA.order !== columnB.order) {
        return columnA.order - columnB.order
      }

      return b.votes.length - a.votes.length
    })

    sortedCards.forEach(card => {
      const column = boardState.columns.find(col => col.id === card.columnId)
      const columnTitle = column ? column.title : 'Unknown Column'

      const row = [
        escapeCSV(columnTitle),
        escapeCSV(card.content),
        escapeCSV(card.author.name),
        card.votes.length.toString(),
        card.reactions.heart.length.toString(),
        card.reactions.thumbsup.length.toString(),
        card.reactions.lightbulb.length.toString()
      ]

      rows.push(row.join(','))
    })

    const csvContent = rows.join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' })
    const fileName = `retrospective-${formatTimestamp(Date.now()).replace(/[^\w-]/g, '-')}.csv`

    saveAs(blob, fileName)
  } catch (error) {
    console.error('Failed to export CSV:', error)
    throw new Error('Failed to export CSV file')
  }
}

// JSON Export
export const exportToJSON = (boardState: BoardState): void => {
  try {
    const exportData: ExportData = {
      boardTitle: boardState.title,
      exportedAt: new Date().toISOString(),
      columns: boardState.columns
        .sort((a, b) => a.order - b.order)
        .map(column => ({
          title: column.title,
          cards: boardState.cards
            .filter(card => card.columnId === column.id)
            .sort((a, b) => b.votes.length - a.votes.length)
            .map(card => ({
              content: card.content,
              author: card.author.name,
              votes: card.votes.length,
              reactions: {
                hearts: card.reactions.heart.length,
                thumbsups: card.reactions.thumbsup.length,
                lightbulbs: card.reactions.lightbulb.length
              }
            }))
        }))
    }

    const jsonContent = JSON.stringify(exportData, null, 2)
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8' })
    const fileName = `retrospective-${formatTimestamp(Date.now()).replace(/[^\w-]/g, '-')}.json`

    saveAs(blob, fileName)
  } catch (error) {
    console.error('Failed to export JSON:', error)
    throw new Error('Failed to export JSON file')
  }
}

// Markdown Export
export const exportToMarkdown = (boardState: BoardState): string => {
  const lines: string[] = []

  lines.push(`# ${boardState.title}`)
  lines.push('')
  lines.push(`*Exported on ${formatTimestamp(Date.now())}*`)
  lines.push('')

  // Sort columns by order
  const sortedColumns = [...boardState.columns].sort((a, b) => a.order - b.order)

  sortedColumns.forEach(column => {
    const columnCards = boardState.cards
      .filter(card => card.columnId === column.id)
      .sort((a, b) => b.votes.length - a.votes.length)

    lines.push(`## ${column.title}`)
    lines.push('')

    if (columnCards.length === 0) {
      lines.push('*No items*')
      lines.push('')
    } else {
      columnCards.forEach(card => {
        let cardLine = `- ${card.content}`

        if (card.votes.length > 0 || hasReactions(card)) {
          const extras: string[] = []

          if (card.votes.length > 0) {
            extras.push(`${card.votes.length} votes`)
          }

          const reactionCounts = []
          if (card.reactions.heart.length > 0) {
            reactionCounts.push(`❤️ ${card.reactions.heart.length}`)
          }
          if (card.reactions.thumbsup.length > 0) {
            reactionCounts.push(`👍 ${card.reactions.thumbsup.length}`)
          }
          if (card.reactions.lightbulb.length > 0) {
            reactionCounts.push(`💡 ${card.reactions.lightbulb.length}`)
          }

          if (reactionCounts.length > 0) {
            extras.push(reactionCounts.join(' '))
          }

          cardLine += ` (${extras.join(', ')})`
        }

        cardLine += ` - ${card.author.name}`
        lines.push(cardLine)
      })

      lines.push('')
    }
  })

  return lines.join('\n')
}

// Copy markdown to clipboard
export const copyMarkdownToClipboard = async (boardState: BoardState): Promise<void> => {
  try {
    const markdown = exportToMarkdown(boardState)
    await navigator.clipboard.writeText(markdown)
  } catch (error) {
    console.error('Failed to copy to clipboard:', error)
    throw new Error('Failed to copy to clipboard')
  }
}

// Utility functions
const escapeCSV = (value: string): string => {
  // Escape double quotes and wrap in quotes if contains comma, quote, or newline
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

const hasReactions = (card: Card): boolean => {
  return (
    card.reactions.heart.length > 0 ||
    card.reactions.thumbsup.length > 0 ||
    card.reactions.lightbulb.length > 0
  )
}