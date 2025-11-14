// P2P Configuration
export const P2P_CONFIG = {
  // PeerJS Configuration
  peerjs: {
    host: '0.peerjs.com',
    port: 443,
    path: '/',
    secure: true,
    debug: 2, // Enable debug logging in development
  },

  // Fallback signaling servers
  signalingServers: [
    'wss://0.peerjs.com', // Official PeerJS cloud
    // Add additional fallback servers as needed
  ],

  // WebRTC Configuration
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    // Add TURN servers here if needed
  ],

  // Connection timeouts
  connectionTimeout: 10000, // 10 seconds
  heartbeatInterval: 5000,  // 5 seconds
  disconnectTimeout: 15000, // 15 seconds
}

// App Configuration
export const APP_CONFIG = {
  // Board settings
  defaultVotesPerUser: 5,
  maxVotesPerCard: 3,
  maxCardLength: 500,

  // Persistence
  localStorageExpiry: 24 * 60 * 60 * 1000, // 24 hours in milliseconds

  // UI settings
  debounceDelay: 100, // milliseconds for batching updates

  // Export settings
  csvDelimiter: ',',

  // User settings
  anonymousNames: [
    'Happy Panda', 'Clever Fox', 'Brave Lion', 'Smart Owl', 'Quick Rabbit',
    'Wise Elephant', 'Swift Cheetah', 'Calm Bear', 'Bold Tiger', 'Kind Dolphin',
    'Creative Monkey', 'Graceful Swan', 'Strong Eagle', 'Gentle Deer', 'Playful Cat'
  ],

  avatarColors: [
    '#ef4444', // red-500
    '#f97316', // orange-500
    '#f59e0b', // yellow-500
    '#10b981', // green-500
    '#3b82f6', // blue-500
    '#8b5cf6', // purple-500
    '#ec4899', // pink-500
    '#06b6d4', // cyan-500
  ]
}

// URL Configuration
export const URL_CONFIG = {
  baseUrl: window.location.origin,
  boardPath: '/board',
}

// Error Messages
export const ERROR_MESSAGES = {
  connectionFailed: 'Failed to connect to the board. The host may be offline.',
  peerDisconnected: 'Connection lost. Attempting to reconnect...',
  invalidBoardLink: 'Invalid board link format.',
  boardNotFound: 'Board not found or no longer exists.',
  exportFailed: 'Failed to export board data.',
}