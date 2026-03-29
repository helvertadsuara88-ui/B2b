import Link from 'next/link'
import { BadgeCheck, TrendingUp } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatNumber } from '@/lib/utils'

interface TrendingBusinessesProps {
  businesses: Array<{
    id: string
    name: string
    slug: string
    logo: string | null
    industry: string | null
    followerCount: number
    isVerified: boolean
  }>
}

export function TrendingBusinesses({ businesses }: TrendingBusinessesProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <TrendingUp className="h-4 w-4 text-brand-600" />
          Trending Businesses
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 p-4 pt-0">
        {businesses.map((biz) => (
          <div key={biz.id} className="flex items-center gap-3">
            <Link href={`/business/${biz.slug}`}>
              <Avatar className="h-10 w-10">
                <AvatarImage src={biz.logo ?? ''} />
                <AvatarFallback className="text-xs">{biz.name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
            </Link>
            <div className="flex-1 overflow-hidden">
              <div className="flex items-center gap-1">
                <Link
                  href={`/business/${biz.slug}`}
                  className="truncate text-sm font-medium text-gray-900 hover:underline"
                >
                  {biz.name}
                </Link>
                {biz.isVerified && <BadgeCheck className="h-3.5 w-3.5 flex-shrink-0 text-brand-600" />}
              </div>
              <p className="truncate text-xs text-gray-500">{biz.industry}</p>
            </div>
            <Button variant="outline" size="sm" className="text-xs h-7 px-2">
              Follow
            </Button>
          </div>
        ))}
        <Link
          href="/network"
          className="block pt-1 text-center text-sm font-medium text-brand-600 hover:underline"
        >
          View all businesses →
        </Link>
      </CardContent>
    </Card>
  )
}
