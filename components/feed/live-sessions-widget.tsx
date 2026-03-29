import Link from 'next/link'
import { Video, Users } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatNumber } from '@/lib/utils'

interface LiveSessionsWidgetProps {
  sessions: Array<{
    id: string
    title: string
    viewerCount: number
    thumbnail: string | null
    business: {
      name: string
      slug: string
      logo: string | null
    }
  }>
}

export function LiveSessionsWidget({ sessions }: LiveSessionsWidgetProps) {
  if (sessions.length === 0) return null

  return (
    <Card className="border-red-100">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500" />
          </span>
          Live Now
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 p-4 pt-0">
        {sessions.map((session) => (
          <Link
            key={session.id}
            href={`/live/${session.id}`}
            className="flex items-center gap-3 rounded-lg p-2 hover:bg-gray-50 transition-colors"
          >
            <div className="relative">
              <Avatar className="h-10 w-10">
                <AvatarImage src={session.business.logo ?? ''} />
                <AvatarFallback className="text-xs">{session.business.name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-1 -right-1">
                <Badge variant="live" className="px-1 py-0 text-[10px]">LIVE</Badge>
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="truncate text-sm font-medium text-gray-900">{session.title}</p>
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <Users className="h-3 w-3" />
                {formatNumber(session.viewerCount)} watching
              </div>
            </div>
          </Link>
        ))}
        <Link
          href="/live"
          className="block pt-1 text-center text-sm font-medium text-red-500 hover:underline"
        >
          Browse all live sessions →
        </Link>
      </CardContent>
    </Card>
  )
}
