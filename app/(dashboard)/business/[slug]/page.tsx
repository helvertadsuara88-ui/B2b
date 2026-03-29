import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import {
  BadgeCheck,
  Globe,
  MapPin,
  Users,
  Package,
  Star,
  MessageSquare,
  Share2,
  Building2,
} from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { PostCard } from '@/components/feed/post-card'
import { ProductCard } from '@/components/marketplace/product-card'
import { formatNumber, formatDate } from '@/lib/utils'

async function getBusiness(slug: string) {
  return db.business.findUnique({
    where: { slug },
    include: {
      user: { select: { id: true, email: true } },
      products: {
        where: { status: 'ACTIVE' },
        take: 8,
        orderBy: { orderCount: 'desc' },
      },
      posts: {
        where: { isPublished: true },
        include: {
          postProducts: {
            include: {
              product: { select: { id: true, name: true, price: true, images: true, slug: true } },
            },
          },
          _count: { select: { comments: true, likes: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
      reviews: {
        include: {},
        orderBy: { createdAt: 'desc' },
        take: 5,
      },
      _count: { select: { products: true, posts: true } },
    },
  })
}

export default async function BusinessProfilePage({
  params,
  searchParams,
}: {
  params: { slug: string }
  searchParams: { tab?: string }
}) {
  const session = await getServerSession(authOptions)
  const business = await getBusiness(params.slug)
  if (!business) notFound()

  const tab = searchParams.tab ?? 'posts'
  const isOwner = session?.user?.businessSlug === params.slug

  return (
    <div className="min-h-full bg-gray-50">
      {/* Cover */}
      <div className="relative h-48 bg-gradient-to-r from-brand-700 to-brand-900 md:h-64">
        {business.coverImage && (
          <Image src={business.coverImage} alt="Cover" fill className="object-cover" />
        )}
        <div className="absolute inset-0 bg-black/20" />
      </div>

      <div className="mx-auto max-w-5xl px-4">
        {/* Profile Header */}
        <div className="-mt-16 flex flex-col gap-4 pb-6 sm:flex-row sm:items-end">
          <div className="flex-shrink-0">
            <Avatar className="h-28 w-28 border-4 border-white shadow-lg">
              <AvatarImage src={business.logo ?? ''} />
              <AvatarFallback className="text-3xl bg-brand-600 text-white">
                {business.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>
          <div className="flex flex-1 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-2">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-900">{business.name}</h1>
                {business.isVerified && (
                  <BadgeCheck className="h-6 w-6 text-brand-600" />
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-gray-600">
                {business.industry && <span className="flex items-center gap-1"><Building2 className="h-4 w-4" />{business.industry}</span>}
                {business.country && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{business.country}</span>}
                {business.website && (
                  <a href={business.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-brand-600 hover:underline">
                    <Globe className="h-4 w-4" />Website
                  </a>
                )}
              </div>
              <div className="mt-2 flex gap-4 text-sm">
                <span className="font-semibold text-gray-900">{formatNumber(business.followerCount)}</span>
                <span className="text-gray-500">followers</span>
                <Separator orientation="vertical" className="h-4" />
                <span className="font-semibold text-gray-900">{business._count.products}</span>
                <span className="text-gray-500">products</span>
              </div>
            </div>
            <div className="flex gap-2">
              {isOwner ? (
                <Button variant="outline" asChild>
                  <Link href="/settings/business">Edit Profile</Link>
                </Button>
              ) : (
                <>
                  <Button variant="outline">
                    <Users className="h-4 w-4" />
                    Follow
                  </Button>
                  <Button asChild>
                    <Link href={`/messages?user=${business.user.id}`}>
                      <MessageSquare className="h-4 w-4" />
                      Message
                    </Link>
                  </Button>
                </>
              )}
              <Button variant="outline" size="icon">
                <Share2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Description */}
        {business.description && (
          <p className="mb-6 text-gray-700 leading-relaxed">{business.description}</p>
        )}

        {/* Stats */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-gray-900">{business._count.products}</div>
              <div className="text-sm text-gray-500">Products</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-gray-900">{business._count.posts}</div>
              <div className="text-sm text-gray-500">Posts</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center gap-1">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span className="text-2xl font-bold text-gray-900">{business.rating.toFixed(1)}</span>
              </div>
              <div className="text-sm text-gray-500">{business.reviewCount} reviews</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-gray-900">{formatNumber(business.followerCount)}</div>
              <div className="text-sm text-gray-500">Followers</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-1 rounded-lg border bg-white p-1 w-fit">
          {[
            { value: 'posts', label: 'Posts' },
            { value: 'products', label: 'Products' },
            { value: 'about', label: 'About' },
          ].map((t) => (
            <Link
              key={t.value}
              href={`/business/${params.slug}?tab=${t.value}`}
              className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                tab === t.value ? 'bg-brand-600 text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {t.label}
            </Link>
          ))}
        </div>

        {/* Tab Content */}
        <div className="pb-8">
          {tab === 'posts' && (
            <div className="space-y-4">
              {business.posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={JSON.parse(JSON.stringify({ ...post, business: { id: business.id, name: business.name, slug: business.slug, logo: business.logo, isVerified: business.isVerified } }))}
                />
              ))}
              {business.posts.length === 0 && (
                <div className="rounded-xl border bg-white p-12 text-center text-gray-500">
                  No posts yet
                </div>
              )}
            </div>
          )}

          {tab === 'products' && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {business.products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={JSON.parse(JSON.stringify({ ...product, business: { name: business.name, slug: business.slug, logo: business.logo, isVerified: business.isVerified, country: business.country } }))}
                  viewMode="grid"
                />
              ))}
              {business.products.length === 0 && (
                <div className="col-span-full rounded-xl border bg-white p-12 text-center text-gray-500">
                  No products listed yet
                </div>
              )}
            </div>
          )}

          {tab === 'about' && (
            <Card>
              <CardContent className="p-6 space-y-4">
                <h2 className="font-semibold text-gray-900">About {business.name}</h2>
                {business.description && <p className="text-gray-700">{business.description}</p>}
                <Separator />
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {business.industry && (
                    <div>
                      <span className="font-medium text-gray-500">Industry</span>
                      <p className="text-gray-900">{business.industry}</p>
                    </div>
                  )}
                  {business.country && (
                    <div>
                      <span className="font-medium text-gray-500">Location</span>
                      <p className="text-gray-900">{business.city ? `${business.city}, ` : ''}{business.country}</p>
                    </div>
                  )}
                  {business.foundedYear && (
                    <div>
                      <span className="font-medium text-gray-500">Founded</span>
                      <p className="text-gray-900">{business.foundedYear}</p>
                    </div>
                  )}
                  {business.employeeCount && (
                    <div>
                      <span className="font-medium text-gray-500">Company Size</span>
                      <p className="text-gray-900">{business.employeeCount} employees</p>
                    </div>
                  )}
                  <div>
                    <span className="font-medium text-gray-500">Member Since</span>
                    <p className="text-gray-900">{formatDate(business.createdAt)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
