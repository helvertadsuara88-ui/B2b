import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET(req: NextRequest, { params }: { params: { userId: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

  const messages = await db.message.findMany({
    where: {
      OR: [
        { senderId: session.user.id, receiverId: params.userId },
        { senderId: params.userId, receiverId: session.user.id },
      ],
    },
    orderBy: { createdAt: 'asc' },
    take: 100,
  })

  // Mark received messages as read
  await db.message.updateMany({
    where: { senderId: params.userId, receiverId: session.user.id, isRead: false },
    data: { isRead: true },
  })

  return NextResponse.json({ messages })
}
