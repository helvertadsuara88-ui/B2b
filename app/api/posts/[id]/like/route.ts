import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

  try {
    await db.like.create({
      data: { postId: params.id, userId: session.user.id },
    })
    await db.post.update({
      where: { id: params.id },
      data: { likeCount: { increment: 1 } },
    })
    return NextResponse.json({ liked: true })
  } catch {
    return NextResponse.json({ message: 'Already liked' }, { status: 409 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

  await db.like.deleteMany({
    where: { postId: params.id, userId: session.user.id },
  })
  await db.post.update({
    where: { id: params.id },
    data: { likeCount: { decrement: 1 } },
  })

  return NextResponse.json({ liked: false })
}
