import { createServer } from 'http'
import { Server } from 'socket.io'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const httpServer = createServer()
const io = new Server(httpServer, {
  cors: {
    origin: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
    credentials: true,
  },
})

// Track online users and live session viewers
const onlineUsers = new Map<string, string>() // socketId -> userId
const liveViewers = new Map<string, Set<string>>() // liveSessionId -> Set<socketId>

io.on('connection', (socket) => {
  const userId = socket.handshake.auth.userId as string
  if (userId) {
    onlineUsers.set(socket.id, userId)
    socket.join(`user:${userId}`)
    io.emit('user_online', { userId })
  }

  console.log(`User connected: ${userId} (${socket.id})`)

  // Direct Messages
  socket.on('send_message', async ({ receiverId, content }: { receiverId: string; content: string }) => {
    if (!userId) return
    try {
      const message = await prisma.message.create({
        data: { senderId: userId, receiverId, content },
        include: {
          sender: { select: { id: true, name: true, image: true } },
        },
      })
      io.to(`user:${receiverId}`).emit('receive_message', message)
    } catch (err) {
      console.error('Message error:', err)
    }
  })

  // Live Sessions
  socket.on('join_live', async ({ liveSessionId }: { liveSessionId: string }) => {
    socket.join(`live:${liveSessionId}`)
    if (!liveViewers.has(liveSessionId)) {
      liveViewers.set(liveSessionId, new Set())
    }
    liveViewers.get(liveSessionId)!.add(socket.id)

    const viewerCount = liveViewers.get(liveSessionId)!.size
    io.to(`live:${liveSessionId}`).emit('live_viewer_count', { count: viewerCount })

    // Update DB viewer count
    await prisma.liveSession.update({
      where: { id: liveSessionId },
      data: {
        viewerCount,
        peakViewers: { set: Math.max(viewerCount, 0) },
      },
    }).catch(() => {})
  })

  socket.on('leave_live', ({ liveSessionId }: { liveSessionId: string }) => {
    socket.leave(`live:${liveSessionId}`)
    liveViewers.get(liveSessionId)?.delete(socket.id)
    const viewerCount = liveViewers.get(liveSessionId)?.size ?? 0
    io.to(`live:${liveSessionId}`).emit('live_viewer_count', { count: viewerCount })
  })

  socket.on('live_chat_message', async ({ liveSessionId, content, userName, userImage }: any) => {
    const message = {
      id: Date.now().toString(),
      liveSessionId,
      userId: userId ?? 'anonymous',
      userName: userName ?? 'Anonymous',
      userImage: userImage ?? null,
      content,
      createdAt: new Date().toISOString(),
    }
    io.to(`live:${liveSessionId}`).emit('live_chat_message', message)

    // Persist to DB
    if (userId && liveSessionId) {
      await prisma.liveMessage.create({
        data: {
          liveSessionId,
          userId,
          userName: userName ?? 'Anonymous',
          userImage: userImage ?? null,
          content,
        },
      }).catch(() => {})
    }
  })

  // Broadcaster ends the live
  socket.on('end_live', async ({ liveSessionId }: { liveSessionId: string }) => {
    io.to(`live:${liveSessionId}`).emit('live_ended', { liveSessionId })
    liveViewers.delete(liveSessionId)
    await prisma.liveSession.update({
      where: { id: liveSessionId },
      data: { status: 'ENDED', endedAt: new Date() },
    }).catch(() => {})
  })

  // Notifications
  socket.on('send_notification', ({ targetUserId, notification }: any) => {
    io.to(`user:${targetUserId}`).emit('notification', notification)
  })

  socket.on('disconnect', () => {
    const uid = onlineUsers.get(socket.id)
    onlineUsers.delete(socket.id)

    // Remove from live rooms
    for (const [sessionId, viewers] of liveViewers.entries()) {
      if (viewers.has(socket.id)) {
        viewers.delete(socket.id)
        io.to(`live:${sessionId}`).emit('live_viewer_count', { count: viewers.size })
      }
    }

    if (uid) io.emit('user_offline', { userId: uid })
    console.log(`User disconnected: ${uid} (${socket.id})`)
  })
})

const PORT = parseInt(process.env.SOCKET_PORT ?? '3001')
httpServer.listen(PORT, () => {
  console.log(`Socket.io server running on port ${PORT}`)
})
