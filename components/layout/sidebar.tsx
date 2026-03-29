'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import {
  Building2,
  Home,
  ShoppingBag,
  MessageSquare,
  Video,
  BarChart3,
  Settings,
  PlusSquare,
  Bell,
  Users,
  Package,
  TrendingUp,
  Shield,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'

const navItems = [
  { href: '/feed', icon: Home, label: 'Feed' },
  { href: '/marketplace', icon: ShoppingBag, label: 'Marketplace' },
  { href: '/live', icon: Video, label: 'Live', badge: 'LIVE' },
  { href: '/messages', icon: MessageSquare, label: 'Messages', badge: '3' },
  { href: '/notifications', icon: Bell, label: 'Notifications', badge: '5' },
  { href: '/network', icon: Users, label: 'Network' },
]

const businessItems = [
  { href: '/dashboard', icon: BarChart3, label: 'Dashboard' },
  { href: '/products', icon: Package, label: 'Products' },
  { href: '/orders', icon: TrendingUp, label: 'Orders' },
  { href: '/analytics', icon: BarChart3, label: 'Analytics' },
]

export function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()

  return (
    <aside className="flex h-full w-64 flex-col border-r bg-white">
      {/* Logo */}
      <div className="flex items-center gap-2 border-b px-6 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600">
          <Building2 className="h-5 w-5 text-white" />
        </div>
        <span className="text-xl font-bold text-gray-900">B2B Connect</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-4 scrollbar-hide">
        {/* Main Navigation */}
        <div className="space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                pathname === item.href || pathname.startsWith(item.href + '/')
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <item.icon className="h-5 w-5 flex-shrink-0" />
              <span className="flex-1">{item.label}</span>
              {item.badge && (
                <Badge
                  variant={item.badge === 'LIVE' ? 'live' : 'default'}
                  className={item.badge === 'LIVE' ? '' : 'h-5 min-w-5 text-xs'}
                >
                  {item.badge}
                </Badge>
              )}
            </Link>
          ))}
        </div>

        {/* Business Section */}
        {session?.user?.businessId && (
          <div className="mt-6">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
              My Business
            </p>
            <div className="space-y-1">
              {businessItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    pathname === item.href
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  )}
                >
                  <item.icon className="h-5 w-5 flex-shrink-0" />
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Admin */}
        {session?.user?.role === 'ADMIN' && (
          <div className="mt-6">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">Admin</p>
            <Link
              href="/admin"
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                pathname.startsWith('/admin')
                  ? 'bg-purple-50 text-purple-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <Shield className="h-5 w-5" />
              Admin Panel
            </Link>
          </div>
        )}

        {/* Create Post CTA */}
        <div className="mt-6">
          <Link
            href="/post/new"
            className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700 transition-colors"
          >
            <PlusSquare className="h-5 w-5" />
            Create Post
          </Link>
        </div>
      </nav>

      {/* User Profile */}
      <div className="border-t p-4">
        <Link href="/profile" className="flex items-center gap-3 rounded-lg p-2 hover:bg-gray-50 transition-colors">
          <Avatar className="h-9 w-9">
            <AvatarImage src={session?.user?.image ?? ''} />
            <AvatarFallback>
              {session?.user?.name?.slice(0, 2).toUpperCase() ?? 'U'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-medium text-gray-900">{session?.user?.name}</p>
            <p className="truncate text-xs text-gray-500">{session?.user?.email}</p>
          </div>
          <Settings className="h-4 w-4 text-gray-400" />
        </Link>
      </div>
    </aside>
  )
}
