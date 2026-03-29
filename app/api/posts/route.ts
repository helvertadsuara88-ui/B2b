import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page') ?? '1')
  const take = 20
  const skip = (page - 1) * take

  const posts = await db.post.findMany({
    where: { isPublished: true },
    include: {
      business: {
        select: { id: true, name: true, slug: true, logo: true, isVerified: true },
      },
      postProducts: {
        include: {
          product: { select: { id: true, name: true, price: true, images: true, slug: true } },
        },
      },
      _count: { select: { comments: true, likes: true } },
    },
    orderBy: { createdAt: 'desc' },
    take,
    skip,
  })

  return NextResponse.json({ posts })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.businessId) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const { content, images = [], type = 'UPDATE', productIds = [] } = await req.json()
  if (!content?.trim()) {
    return NextResponse.json({ message: 'Content is required' }, { status: 400 })
  }

  const post = await db.post.create({
    data: {
      businessId: session.user.businessId,
      content,
      images,
      type,
      postProducts: productIds.length > 0 ? {
        create: productIds.map((id: string) => ({ productId: id })),
      } : undefined,
    },
  })

  return NextResponse.json(post, { status: 201 })
}
