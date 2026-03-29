import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import {
  Users,
  Building2,
  Package,
  ShoppingCart,
  DollarSign,
  Shield,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { formatCurrency, formatNumber, formatRelativeTime } from '@/lib/utils'

async function getAdminStats() {
  const [users, businesses, products, orders, pendingVerifications, recentOrders] = await Promise.all([
    db.user.count(),
    db.business.count(),
    db.product.count({ where: { status: 'ACTIVE' } }),
    db.order.aggregate({
      _count: { id: true },
      _sum: { total: true, commission: true },
    }),
    db.business.findMany({
      where: { isVerified: false },
      include: { user: { select: { email: true } } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    db.order.findMany({
      include: {
        buyer: { select: { name: true } },
        business: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 8,
    }),
  ])

  return { users, businesses, products, orders, pendingVerifications, recentOrders }
}

export default async function AdminPage() {
  const session = await getServerSession(authOptions)
  if (session?.user?.role !== 'ADMIN') redirect('/feed')

  const { users, businesses, products, orders, pendingVerifications, recentOrders } = await getAdminStats()

  const stats = [
    { title: 'Total Users', value: formatNumber(users), icon: Users, color: 'text-blue-600 bg-blue-50' },
    { title: 'Businesses', value: formatNumber(businesses), icon: Building2, color: 'text-purple-600 bg-purple-50' },
    { title: 'Active Products', value: formatNumber(products), icon: Package, color: 'text-green-600 bg-green-50' },
    { title: 'Total Orders', value: formatNumber(orders._count.id), icon: ShoppingCart, color: 'text-orange-600 bg-orange-50' },
    { title: 'Total GMV', value: formatCurrency(orders._sum.total ?? 0), icon: DollarSign, color: 'text-teal-600 bg-teal-50' },
    { title: 'Commission Earned', value: formatCurrency(orders._sum.commission ?? 0), icon: TrendingUp, color: 'text-red-600 bg-red-50' },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600">
          <Shield className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-sm text-gray-500">Platform management overview</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-4">
              <div className={`mb-2 flex h-9 w-9 items-center justify-center rounded-lg ${stat.color}`}>
                <stat.icon className="h-4 w-4" />
              </div>
              <p className="text-xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-500">{stat.title}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Pending Verifications */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              Pending Verifications
              {pendingVerifications.length > 0 && (
                <Badge variant="warning">{pendingVerifications.length}</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingVerifications.length === 0 ? (
              <p className="py-4 text-center text-sm text-gray-500">All businesses verified</p>
            ) : (
              <div className="space-y-3">
                {pendingVerifications.map((biz) => (
                  <div key={biz.id} className="flex items-center justify-between rounded-lg border p-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={biz.logo ?? ''} />
                        <AvatarFallback>{biz.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{biz.name}</p>
                        <p className="text-xs text-gray-500">{biz.user.email}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs text-red-600 border-red-200 hover:bg-red-50"
                      >
                        Reject
                      </Button>
                      <Button size="sm" className="h-7 text-xs">Verify</Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-gray-900">{order.orderNumber}</p>
                    <p className="text-xs text-gray-500">{order.buyer.name} → {order.business.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatCurrency(order.total)}</p>
                    <p className="text-xs text-green-600">+{formatCurrency(order.commission)} fee</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Admin Actions */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Manage Users', href: '/admin/users', icon: Users, color: 'text-blue-600' },
          { label: 'Manage Businesses', href: '/admin/businesses', icon: Building2, color: 'text-purple-600' },
          { label: 'View All Orders', href: '/admin/orders', icon: ShoppingCart, color: 'text-orange-600' },
          { label: 'Commission Reports', href: '/admin/commissions', icon: DollarSign, color: 'text-green-600' },
        ].map((action) => (
          <a
            key={action.label}
            href={action.href}
            className="flex items-center gap-3 rounded-xl border bg-white p-4 hover:shadow-md transition-shadow"
          >
            <action.icon className={`h-5 w-5 ${action.color}`} />
            <span className="text-sm font-medium text-gray-700">{action.label}</span>
          </a>
        ))}
      </div>
    </div>
  )
}
