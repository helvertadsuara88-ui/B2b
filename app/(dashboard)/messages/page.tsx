import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { MessagesClient } from '@/components/messages/messages-client'

async function getConversations(userId: string) {
  const messages = await db.message.findMany({
    where: { OR: [{ senderId: userId }, { receiverId: userId }] },
    include: {
      sender: { select: { id: true, name: true, image: true, business: { select: { name: true, logo: true } } } },
      receiver: { select: { id: true, name: true, image: true, business: { select: { name: true, logo: true } } } },
    },
    orderBy: { createdAt: 'desc' },
  })

  const conversationsMap = new Map<string, any>()
  for (const msg of messages) {
    const otherId = msg.senderId === userId ? msg.receiverId : msg.senderId
    if (!conversationsMap.has(otherId)) {
      const other = msg.senderId === userId ? msg.receiver : msg.sender
      const unreadCount = await db.message.count({
        where: { senderId: otherId, receiverId: userId, isRead: false },
      })
      conversationsMap.set(otherId, {
        userId: otherId,
        user: other,
        lastMessage: msg,
        unreadCount,
      })
    }
  }
  return Array.from(conversationsMap.values())
}

export default async function MessagesPage() {
  const session = await getServerSession(authOptions)
  const conversations = await getConversations(session!.user.id)

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      <MessagesClient
        initialConversations={JSON.parse(JSON.stringify(conversations))}
        currentUserId={session!.user.id}
      />
    </div>
  )
}
