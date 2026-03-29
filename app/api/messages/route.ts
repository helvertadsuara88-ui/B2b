import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

  const { receiverId, content } = await req.json()
  if (!receiverId || !content?.trim()) {
    return NextResponse.json({ message: 'Missing fields' }, { status: 400 })
  }

  const message = await db.message.create({
    data: {
      senderId: session.user.id,
      receiverId,
      content,
    },
  })

  return NextResponse.json(message, { status: 201 })
}
