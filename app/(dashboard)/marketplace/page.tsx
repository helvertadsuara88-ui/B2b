import { db } from '@/lib/db'
import { MarketplaceClient } from '@/components/marketplace/marketplace-client'

export const metadata = { title: 'Marketplace' }

async function getProducts(params: {
  search?: string
  category?: string
  minPrice?: number
  maxPrice?: number
  page?: number
}) {
  const { search, category, page = 1 } = params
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

  const [products, total] = await Promise.all([
    db.product.findMany({
      where,
      include: {
        business: {
          select: { name: true, slug: true, logo: true, isVerified: true, country: true },
        },
      },
      orderBy: [{ isFeatured: 'desc' }, { orderCount: 'desc' }],
      take,
      skip,
    }),
    db.product.count({ where }),
  ])

  return { products, total, pages: Math.ceil(total / take) }
}

async function getCategories() {
  const categories = await db.product.groupBy({
    by: ['category'],
    _count: { category: true },
    orderBy: { _count: { category: 'desc' } },
  })
  return categories.map((c) => ({ name: c.category, count: c._count.category }))
}

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: { search?: string; category?: string; page?: string }
}) {
  const page = parseInt(searchParams.page ?? '1')
  const [{ products, total, pages }, categories] = await Promise.all([
    getProducts({ ...searchParams, page }),
    getCategories(),
  ])

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Marketplace</h1>
        <p className="mt-1 text-gray-600">
          {total.toLocaleString()} products from verified businesses worldwide
        </p>
      </div>
      <MarketplaceClient
        initialProducts={JSON.parse(JSON.stringify(products))}
        categories={categories}
        total={total}
        pages={pages}
        currentPage={page}
      />
    </div>
  )
}
