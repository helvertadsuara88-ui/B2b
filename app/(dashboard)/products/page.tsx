import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import Link from 'next/link'
import Image from 'next/image'
import { Plus, Package, Edit, Eye, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'

export default async function ProductsPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.businessId) redirect('/dashboard')

  const products = await db.product.findMany({
    where: { businessId: session.user.businessId },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="mt-1 text-gray-600">{products.length} products listed</p>
        </div>
        <Button asChild>
          <Link href="/products/new">
            <Plus className="h-4 w-4" />
            Add Product
          </Link>
        </Button>
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed bg-white p-16 text-center">
          <Package className="mx-auto mb-4 h-16 w-16 text-gray-200" />
          <h3 className="text-xl font-semibold text-gray-700">No products yet</h3>
          <p className="mt-2 text-gray-500">Add your first product to start selling</p>
          <Button className="mt-6" asChild>
            <Link href="/products/new">Add First Product</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((product) => (
            <Card key={product.id}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                  {product.images[0] ? (
                    <Image src={product.images[0]} alt={product.name} fill className="object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Package className="h-6 w-6 text-gray-300" />
                    </div>
                  )}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="font-semibold text-gray-900 truncate">{product.name}</p>
                  <p className="text-sm text-gray-500">{product.category}</p>
                  <p className="text-sm font-medium text-brand-600">{formatCurrency(product.price)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-center">
                    <p className="text-lg font-bold text-gray-900">{product.stock}</p>
                    <p className="text-xs text-gray-400">Stock</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-gray-900">{product.orderCount}</p>
                    <p className="text-xs text-gray-400">Orders</p>
                  </div>
                  <Badge variant={
                    product.status === 'ACTIVE' ? 'success' :
                    product.status === 'OUT_OF_STOCK' ? 'warning' : 'secondary'
                  }>
                    {product.status}
                  </Badge>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                      <Link href={`/products/${product.slug}`}><Eye className="h-4 w-4" /></Link>
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                      <Link href={`/products/${product.slug}/edit`}><Edit className="h-4 w-4" /></Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
