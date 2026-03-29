import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await db.liveSession.findUnique({
    where: { id: params.id },
    include: {
      business: { select: { name: true, slug: true, logo: true, isVerified: true } },
      messages: {
        orderBy: { createdAt: 'asc' },
        take: 50,
      },
    },
  })

  if (!session) return NextResponse.json({ message: 'Not found' }, { status: 404 })
  return NextResponse.json(session)
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const { status } = await req.json()
  const session = await db.liveSession.update({
    where: { id: params.id },
    data: {
      status,
      endedAt: status === 'ENDED' ? new Date() : undefined,
    },
  })
  return NextResponse.json(session)
}
