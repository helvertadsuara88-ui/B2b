import { db } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { LivePageClient } from '@/components/live/live-page-client'

export const metadata = { title: 'Live Sessions' }

async function getLiveSessions() {
  const [live, upcoming] = await Promise.all([
    db.liveSession.findMany({
      where: { status: 'LIVE' },
      include: {
        business: { select: { name: true, slug: true, logo: true, isVerified: true } },
      },
      orderBy: { viewerCount: 'desc' },
    }),
    db.liveSession.findMany({
      where: { status: 'SCHEDULED' },
      include: {
        business: { select: { name: true, slug: true, logo: true, isVerified: true } },
      },
      orderBy: { scheduledAt: 'asc' },
      take: 12,
    }),
  ])
  return { live, upcoming }
}

export default async function LivePage() {
  const session = await getServerSession(authOptions)
  const { live, upcoming } = await getLiveSessions()

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <LivePageClient
        liveSessions={JSON.parse(JSON.stringify(live))}
        upcomingSessions={JSON.parse(JSON.stringify(upcoming))}
        canStartLive={!!session?.user?.businessId}
      />
    </div>
  )
}
