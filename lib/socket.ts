import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null

export function getSocket(): Socket {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL ?? 'http://localhost:3001', {
      withCredentials: true,
      autoConnect: false,
    })
  }
  return socket
}

export function connectSocket(userId: string): Socket {
  const s = getSocket()
  if (!s.connected) {
    s.auth = { userId }
    s.connect()
  }
  return s
}

export function disconnectSocket(): void {
  if (socket?.connected) {
    socket.disconnect()
  }
}

export const SOCKET_EVENTS = {
  // Connection
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',

  // Messages
  SEND_MESSAGE: 'send_message',
  RECEIVE_MESSAGE: 'receive_message',
  MESSAGE_READ: 'message_read',

  // Notifications
  NOTIFICATION: 'notification',

  // Live sessions
  JOIN_LIVE: 'join_live',
  LEAVE_LIVE: 'leave_live',
  LIVE_CHAT_MESSAGE: 'live_chat_message',
  LIVE_VIEWER_COUNT: 'live_viewer_count',
  LIVE_STARTED: 'live_started',
  LIVE_ENDED: 'live_ended',

  // Posts
  POST_LIKED: 'post_liked',
  NEW_COMMENT: 'new_comment',

  // Online status
  USER_ONLINE: 'user_online',
  USER_OFFLINE: 'user_offline',
} as const
