import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { formatCurrency, formatRelativeTime } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const statusColors: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'info' | 'live'> = {
  PENDING: 'warning',
  CONFIRMED: 'info',
  PROCESSING: 'info',
  SHIPPED: 'default',
  DELIVERED: 'success',
  CANCELLED: 'destructive',
  REFUNDED: 'secondary',
}

export default async function OrdersPage() {
  const session = await getServerSession(authOptions)

  const where = session?.user?.businessId
    ? { businessId: session.user.businessId }
    : { buyerId: session!.user.id }

  const orders = await db.order.findMany({
    where,
    include: {
      items: { include: { product: { select: { name: true, images: true } } } },
      buyer: { select: { name: true, email: true } },
      business: { select: { name: true, slug: true, logo: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">
        {session?.user?.businessId ? 'Incoming Orders' : 'My Orders'}
      </h1>

      {orders.length === 0 ? (
        <div className="rounded-xl border bg-white p-12 text-center text-gray-500">
          No orders yet
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">{order.orderNumber}</p>
                    <p className="text-sm text-gray-500">
                      {session?.user?.businessId
                        ? `From: ${order.buyer.name}`
                        : `From: ${order.business.name}`}
                    </p>
                    <p className="text-xs text-gray-400">{formatRelativeTime(order.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant={statusColors[order.status] ?? 'secondary'}>
                      {order.status}
                    </Badge>
                    <p className="mt-1 font-bold text-gray-900">{formatCurrency(order.total)}</p>
                    <p className="text-xs text-gray-400">Commission: {formatCurrency(order.commission)}</p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2 overflow-x-auto">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex-shrink-0 rounded-lg bg-gray-50 p-2 text-xs">
                      <span className="font-medium">{item.product.name}</span>
                      <span className="ml-1 text-gray-500">x{item.quantity}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
