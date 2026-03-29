'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Video, Users, Clock, Plus, BadgeCheck, Calendar, Loader2 } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatNumber, formatDate } from '@/lib/utils'

interface LivePageClientProps {
  liveSessions: any[]
  upcomingSessions: any[]
  canStartLive: boolean
}

export function LivePageClient({ liveSessions, upcomingSessions, canStartLive }: LivePageClientProps) {
  const [showScheduleModal, setShowScheduleModal] = useState(false)

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Live Sessions</h1>
          <p className="mt-1 text-gray-600">Watch businesses showcase products in real-time</p>
        </div>
        {canStartLive && (
          <Button onClick={() => setShowScheduleModal(true)}>
            <Plus className="h-4 w-4" />
            Go Live
          </Button>
        )}
      </div>

      {liveSessions.length > 0 && (
        <section className="mb-8">
          <div className="mb-4 flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500" />
            </span>
            <h2 className="text-lg font-semibold text-gray-900">Live Now ({liveSessions.length})</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {liveSessions.map((session) => (
              <LiveSessionCard key={session.id} session={session} isLive />
            ))}
          </div>
        </section>
      )}

      {upcomingSessions.length > 0 && (
        <section>
          <div className="mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-gray-500" />
            <h2 className="text-lg font-semibold text-gray-900">Upcoming Sessions</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {upcomingSessions.map((session) => (
              <LiveSessionCard key={session.id} session={session} isLive={false} />
            ))}
          </div>
        </section>
      )}

      {liveSessions.length === 0 && upcomingSessions.length === 0 && (
        <div className="rounded-2xl border bg-white p-16 text-center">
          <Video className="mx-auto mb-4 h-16 w-16 text-gray-200" />
          <h3 className="text-xl font-semibold text-gray-700">No live sessions right now</h3>
          <p className="mt-2 text-gray-500">Check back later or follow businesses to get notified</p>
          {canStartLive && (
            <Button className="mt-6" onClick={() => setShowScheduleModal(true)}>
              <Plus className="h-4 w-4" />
              Start a Live Session
            </Button>
          )}
        </div>
      )}

      {showScheduleModal && (
        <ScheduleLiveModal onClose={() => setShowScheduleModal(false)} />
      )}
    </div>
  )
}

function LiveSessionCard({ session, isLive }: { session: any; isLive: boolean }) {
  return (
    <Link href={`/live/${session.id}`}>
      <Card className="group overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
        <div className="relative aspect-video bg-gray-900">
          {session.thumbnail ? (
            <Image
              src={session.thumbnail}
              alt={session.title}
              fill
              className="object-cover opacity-80 group-hover:opacity-90 transition-opacity"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Video className="h-12 w-12 text-gray-600" />
            </div>
          )}
          {isLive ? (
            <div className="absolute left-2 top-2 flex items-center gap-1.5 rounded-full bg-red-500 px-2.5 py-1 text-xs font-bold text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              LIVE
            </div>
          ) : (
            <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-gray-900/70 px-2.5 py-1 text-xs text-white">
              <Clock className="h-3 w-3" />
              {session.scheduledAt ? formatDate(session.scheduledAt) : 'Coming Soon'}
            </div>
          )}
          {isLive && (
            <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-xs text-white">
              <Users className="h-3 w-3" />
              {formatNumber(session.viewerCount)}
            </div>
          )}
        </div>
        <CardContent className="p-3">
          <h3 className="font-semibold text-gray-900 line-clamp-2">{session.title}</h3>
          <div className="mt-2 flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarImage src={session.business.logo ?? ''} />
              <AvatarFallback className="text-[10px]">{session.business.name.slice(0, 1)}</AvatarFallback>
            </Avatar>
            <span className="text-sm text-gray-600">{session.business.name}</span>
            {session.business.isVerified && <BadgeCheck className="h-3.5 w-3.5 text-brand-600" />}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

function ScheduleLiveModal({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const res = await fetch('/api/live', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description }),
      })
      const data = await res.json()
      if (data.id) {
        window.location.href = `/live/${data.id}/broadcast`
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6">
        <h2 className="text-xl font-bold text-gray-900">Start a Live Session</h2>
        <p className="mt-1 text-sm text-gray-500">Go live to showcase your products to buyers</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Session Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., New Summer Collection Launch"
              className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Description (optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell viewers what you'll be showcasing..."
              rows={3}
              className="w-full resize-none rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1 bg-red-500 hover:bg-red-600" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Video className="h-4 w-4" />}
              {isSubmitting ? 'Starting...' : 'Go Live Now'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
