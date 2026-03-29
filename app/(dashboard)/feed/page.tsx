import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { FeedClient } from '@/components/feed/feed-client'
import { CreatePostCard } from '@/components/feed/create-post-card'
import { TrendingBusinesses } from '@/components/feed/trending-businesses'
import { LiveSessionsWidget } from '@/components/feed/live-sessions-widget'

async function getFeedPosts() {
  return db.post.findMany({
    where: { isPublished: true },
    include: {
      business: {
        select: { id: true, name: true, slug: true, logo: true, isVerified: true },
      },
      postProducts: {
        include: {
          product: {
            select: { id: true, name: true, price: true, images: true, slug: true },
          },
        },
      },
      _count: { select: { comments: true, likes: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 20,
  })
}

async function getTrendingBusinesses() {
  return db.business.findMany({
    where: { isVerified: true },
    select: {
      id: true, name: true, slug: true, logo: true,
      industry: true, followerCount: true, isVerified: true,
    },
    orderBy: { followerCount: 'desc' },
    take: 5,
  })
}

async function getLiveSessions() {
  return db.liveSession.findMany({
    where: { status: 'LIVE' },
    include: {
      business: { select: { name: true, slug: true, logo: true } },
    },
    take: 3,
  })
}

export default async function FeedPage() {
  const session = await getServerSession(authOptions)
  const [posts, businesses, liveSessions] = await Promise.all([
    getFeedPosts(),
    getTrendingBusinesses(),
    getLiveSessions(),
  ])

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {session?.user?.businessId && <CreatePostCard />}
          <FeedClient initialPosts={JSON.parse(JSON.stringify(posts))} />
        </div>
        <div className="space-y-4">
          {liveSessions.length > 0 && (
            <LiveSessionsWidget sessions={JSON.parse(JSON.stringify(liveSessions))} />
          )}
          <TrendingBusinesses businesses={JSON.parse(JSON.stringify(businesses))} />
        </div>
      </div>
    </div>
  )
}
