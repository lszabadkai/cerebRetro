import { nanoid } from 'nanoid'
import { APP_CONFIG } from '../constants/config'

// ID Generation
export const generateId = (): string => nanoid()

export const generatePeerId = (): string => nanoid(12)

export const generateBoardId = (templateId: string): string =>
  `${templateId}-${nanoid(8)}`

// Random name and color selection
export const getRandomName = (): string => {
  const names = APP_CONFIG.anonymousNames
  return names[Math.floor(Math.random() * names.length)]
}

export const getRandomColor = (): string => {
  const colors = APP_CONFIG.avatarColors
  return colors[Math.floor(Math.random() * colors.length)]
}

// URL handling
export const createBoardUrl = (peerId: string, boardId: string): string => {
  return `${window.location.origin}/#/board/${peerId}/${boardId}`
}

export const parseBoardUrl = (url: string): { peerId: string; boardId: string } | null => {
  try {
    // Handle both full URLs and hash fragments
    const hashPart = url.includes('#') ? url.split('#')[1] : url
    const match = hashPart.match(/\/board\/([^\/]+)\/([^\/]+)/)

    if (match) {
      return {
        peerId: match[1],
        boardId: match[2]
      }
    }
  } catch (error) {
    console.error('Error parsing board URL:', error)
  }

  return null
}

// Time utilities
export const formatTimestamp = (timestamp: number): string => {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(timestamp))
}

export const isExpired = (timestamp: number, expiryMs: number): boolean => {
  return Date.now() - timestamp > expiryMs
}

// Debouncing
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>

  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

// Content validation
export const sanitizeCardContent = (content: string): string => {
  // Basic sanitization - remove dangerous characters
  return content
    .trim()
    .slice(0, APP_CONFIG.maxCardLength)
    .replace(/[<>]/g, '') // Remove basic HTML chars
}

export const validateCardContent = (content: string): boolean => {
  return content.trim().length > 0 && content.length <= APP_CONFIG.maxCardLength
}

// Local storage utilities
export const saveToLocalStorage = (key: string, data: any): void => {
  try {
    const item = {
      data,
      timestamp: Date.now()
    }
    localStorage.setItem(key, JSON.stringify(item))
  } catch (error) {
    console.warn('Failed to save to localStorage:', error)
  }
}

export const loadFromLocalStorage = <T>(key: string): T | null => {
  try {
    const item = localStorage.getItem(key)
    if (!item) return null

    const parsed = JSON.parse(item)

    // Check if expired
    if (isExpired(parsed.timestamp, APP_CONFIG.localStorageExpiry)) {
      localStorage.removeItem(key)
      return null
    }

    return parsed.data as T
  } catch (error) {
    console.warn('Failed to load from localStorage:', error)
    return null
  }
}

// Array utilities
export const moveItemInArray = <T>(array: T[], fromIndex: number, toIndex: number): T[] => {
  const result = [...array]
  const [removed] = result.splice(fromIndex, 1)
  result.splice(toIndex, 0, removed)
  return result
}