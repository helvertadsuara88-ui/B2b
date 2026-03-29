import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { generateOrderNumber, calculateCommission } from '@/lib/utils'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

  const where = session.user.businessId
    ? { businessId: session.user.businessId }
    : { buyerId: session.user.id }

  const orders = await db.order.findMany({
    where,
    include: {
      items: {
        include: { product: { select: { name: true, images: true, slug: true } } },
      },
      buyer: { select: { name: true, email: true } },
      business: { select: { name: true, slug: true, logo: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ orders })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

  const { items, businessId, shippingAddress, notes } = await req.json()

  if (!items?.length || !businessId) {
    return NextResponse.json({ message: 'Items and businessId required' }, { status: 400 })
  }

  // Fetch products and calculate total
  const productIds = items.map((i: any) => i.productId)
  const products = await db.product.findMany({
    where: { id: { in: productIds } },
  })

  const productMap = new Map(products.map((p) => [p.id, p]))
  let subtotal = 0
  const orderItems = items.map((item: any) => {
    const product = productMap.get(item.productId)!
    const total = product.price * item.quantity
    subtotal += total
    return { productId: item.productId, quantity: item.quantity, price: product.price, total }
  })

  const business = await db.business.findUnique({ where: { id: businessId } })
  if (!business) return NextResponse.json({ message: 'Business not found' }, { status: 404 })

  const commissionRate = business.commissionRate
  const commission = calculateCommission(subtotal, commissionRate)
  const total = subtotal

  const order = await db.order.create({
    data: {
      orderNumber: generateOrderNumber(),
      buyerId: session.user.id,
      businessId,
      subtotal,
      commission,
      commissionRate,
      total,
      shippingAddress: shippingAddress ?? null,
      notes: notes ?? null,
      items: { create: orderItems },
    },
    include: {
      items: true,
    },
  })

  return NextResponse.json(order, { status: 201 })
}
