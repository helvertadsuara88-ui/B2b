import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import {
  TrendingUp,
  Package,
  ShoppingCart,
  Users,
  DollarSign,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatNumber, formatRelativeTime } from '@/lib/utils'

async function getDashboardData(businessId: string) {
  const [products, orders, recentOrders] = await Promise.all([
    db.product.count({ where: { businessId } }),
    db.order.aggregate({
      where: { businessId },
      _sum: { total: true, commission: true },
      _count: { id: true },
    }),
    db.order.findMany({
      where: { businessId },
      include: {
        items: { include: { product: { select: { name: true } } } },
        buyer: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ])

  return { products, orders, recentOrders }
}

const statusColors: Record<string, string> = {
  PENDING: 'warning',
  CONFIRMED: 'info',
  PROCESSING: 'info',
  SHIPPED: 'default',
  DELIVERED: 'success',
  CANCELLED: 'destructive',
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.businessId) redirect('/onboarding')

  const { products, orders, recentOrders } = await getDashboardData(session.user.businessId)
  const totalRevenue = orders._sum.total ?? 0
  const totalCommission = orders._sum.commission ?? 0
  const netRevenue = totalRevenue - totalCommission
  const orderCount = orders._count.id

  const stats = [
    {
      title: 'Total Revenue',
      value: formatCurrency(netRevenue),
      change: '+12.5%',
      positive: true,
      icon: DollarSign,
      color: 'text-green-600 bg-green-50',
    },
    {
      title: 'Total Orders',
      value: orderCount.toString(),
      change: '+8.2%',
      positive: true,
      icon: ShoppingCart,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      title: 'Active Products',
      value: products.toString(),
      change: '+3',
      positive: true,
      icon: Package,
      color: 'text-purple-600 bg-purple-50',
    },
    {
      title: 'Commission Paid',
      value: formatCurrency(totalCommission),
      change: '-5%',
      positive: false,
      icon: TrendingUp,
      color: 'text-orange-600 bg-orange-50',
    },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Business Dashboard</h1>
        <p className="mt-1 text-gray-600">Overview of your business performance</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
                <div className={`flex items-center gap-1 text-sm font-medium ${stat.positive ? 'text-green-600' : 'text-red-600'}`}>
                  {stat.positive ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                  {stat.change}
                </div>
              </div>
              <div className="mt-3">
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.title}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Orders</CardTitle>
              <a href="/orders" className="text-sm text-brand-600 hover:underline">View all</a>
            </CardHeader>
            <CardContent>
              {recentOrders.length === 0 ? (
                <p className="py-8 text-center text-gray-500">No orders yet</p>
              ) : (
                <div className="space-y-3">
                  {recentOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between rounded-lg border p-3">
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{order.orderNumber}</p>
                        <p className="text-xs text-gray-500">
                          {order.buyer.name} · {order.items[0]?.product.name}{order.items.length > 1 ? ` +${order.items.length - 1} more` : ''}
                        </p>
                        <p className="text-xs text-gray-400">{formatRelativeTime(order.createdAt)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">{formatCurrency(order.total)}</p>
                        <Badge variant={(statusColors[order.status] as any) ?? 'secondary'} className="mt-1 text-xs">
                          {order.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { label: 'Add New Product', href: '/products/new', icon: Package },
                { label: 'Create Post', href: '/post/new', icon: BarChart3 },
                { label: 'Go Live', href: '/live', icon: Eye },
                { label: 'View Analytics', href: '/analytics', icon: TrendingUp },
              ].map((action) => (
                <a
                  key={action.label}
                  href={action.href}
                  className="flex items-center gap-3 rounded-lg p-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <action.icon className="h-4 w-4 text-gray-400" />
                  {action.label}
                </a>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Platform Fee</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-gray-900">5%</p>
              <p className="mt-1 text-sm text-gray-500">Commission on each sale</p>
              <div className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                Upgrade to Pro for 3% commission
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
