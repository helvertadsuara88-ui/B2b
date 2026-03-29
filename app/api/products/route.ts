import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { generateSlug } from '@/lib/utils'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page') ?? '1')
  const search = searchParams.get('search')
  const category = searchParams.get('category')
  const businessId = searchParams.get('businessId')
  const take = 24
  const skip = (page - 1) * take

  const where: any = { status: 'ACTIVE' }
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ]
  }
  if (category) where.category = category
  if (businessId) where.businessId = businessId

  const [products, total] = await Promise.all([
    db.product.findMany({
      where,
      include: {
        business: { select: { name: true, slug: true, logo: true, isVerified: true, country: true } },
      },
      orderBy: [{ isFeatured: 'desc' }, { orderCount: 'desc' }],
      take,
      skip,
    }),
    db.product.count({ where }),
  ])

  return NextResponse.json({ products, total, pages: Math.ceil(total / take) })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.businessId) {
    return NextResponse.json({ message: 'Business account required' }, { status: 403 })
  }

  const body = await req.json()
  const { name, description, price, comparePrice, images, category, tags, sku, stock, minOrder, unit } = body

  if (!name || !price || !category) {
    return NextResponse.json({ message: 'Name, price, and category are required' }, { status: 400 })
  }

  let slug = generateSlug(name)
  const slugExists = await db.product.findUnique({ where: { slug } })
  if (slugExists) slug = `${slug}-${Date.now()}`

  const product = await db.product.create({
    data: {
      businessId: session.user.businessId,
      name,
      slug,
      description: description ?? null,
      price: parseFloat(price),
      comparePrice: comparePrice ? parseFloat(comparePrice) : null,
      images: images ?? [],
      category,
      tags: tags ?? [],
      sku: sku ?? null,
      stock: stock ? parseInt(stock) : 0,
      minOrder: minOrder ? parseInt(minOrder) : 1,
      unit: unit ?? 'piece',
    },
  })

  return NextResponse.json(product, { status: 201 })
}
