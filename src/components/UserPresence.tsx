import { useP2PStore } from '../stores/p2pStore'
import { useBoardStore } from '../stores/boardStore'

interface UserPresenceProps {
  className?: string
}

export default function UserPresence({ className = '' }: UserPresenceProps) {
  const { currentUser, connectedPeers } = useP2PStore()
  const { users } = useBoardStore()

  // Combine current user and connected peers
  const allUsers: any[] = []

  if (currentUser) {
    allUsers.push(currentUser)
  }

  connectedPeers.forEach((peer) => {
    allUsers.push(peer)
  })

  // Also include users from board store (may include disconnected users)
  users.forEach((user) => {
    if (!allUsers.some(u => u.id === user.id)) {
      allUsers.push(user)
    }
  })

  const activeUsers = allUsers.filter(user => user.isConnected !== false)
  const totalUsers = allUsers.length

  return (
    <div className={`flex items-center space-x-4 ${className}`}>
      {/* User Count */}
      <div className="flex items-center text-sm text-gray-600">
        <span className="flex items-center space-x-1">
          <span>👥</span>
          <span>{activeUsers.length} active</span>
          {totalUsers > activeUsers.length && (
            <span className="text-gray-400">
              ({totalUsers} total)
            </span>
          )}
        </span>
      </div>

      {/* User Avatars */}
      <div className="flex -space-x-2">
        {activeUsers.slice(0, 5).map((user) => (
          <div
            key={user.id}
            className="relative"
            title={user.name + (user.isHost ? ' (Host)' : '')}
          >
            <div
              className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-medium"
              style={{ backgroundColor: user.color }}
            >
              {user.name.charAt(0).toUpperCase()}
            </div>
            {user.isHost && (
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center text-xs">
                👑
              </div>
            )}
            <div
              className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border border-white ${
                user.isConnected !== false ? 'bg-green-400' : 'bg-gray-400'
              }`}
            />
          </div>
        ))}

        {activeUsers.length > 5 && (
          <div className="w-8 h-8 rounded-full border-2 border-white bg-gray-300 flex items-center justify-center text-gray-600 text-xs font-medium">
            +{activeUsers.length - 5}
          </div>
        )}
      </div>

      {/* Expand User List (when clicked) */}
      {activeUsers.length > 0 && (
        <div className="hidden lg:block">
          <details className="relative">
            <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700">
              View all
            </summary>
            <div className="absolute top-6 right-0 z-10 w-64 bg-white border border-gray-200 rounded-lg shadow-lg p-3">
              <h4 className="font-medium text-gray-900 mb-2">Active Users</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {activeUsers.map((user) => (
                  <div key={user.id} className="flex items-center space-x-2">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs"
                      style={{ backgroundColor: user.color }}
                    >
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="flex-1 text-sm text-gray-900">
                      {user.name}
                    </span>
                    {user.isHost && (
                      <span className="text-xs text-yellow-600">Host</span>
                    )}
                    <div
                      className={`w-2 h-2 rounded-full ${
                        user.isConnected !== false ? 'bg-green-400' : 'bg-gray-400'
                      }`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </details>
        </div>
      )}
    </div>
  )
}