import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  const sessions = await db.liveSession.findMany({
    where: { status: { in: ['LIVE', 'SCHEDULED'] } },
    include: {
      business: { select: { name: true, slug: true, logo: true, isVerified: true } },
    },
    orderBy: [{ status: 'asc' }, { viewerCount: 'desc' }],
  })
  return NextResponse.json(sessions)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.businessId) {
    return NextResponse.json({ message: 'Business account required' }, { status: 403 })
  }

  const { title, description, scheduledAt } = await req.json()
  if (!title?.trim()) {
    return NextResponse.json({ message: 'Title is required' }, { status: 400 })
  }

  const liveSession = await db.liveSession.create({
    data: {
      businessId: session.user.businessId,
      title,
      description: description ?? null,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      status: scheduledAt ? 'SCHEDULED' : 'LIVE',
      startedAt: scheduledAt ? null : new Date(),
    },
  })

  return NextResponse.json(liveSession, { status: 201 })
}
