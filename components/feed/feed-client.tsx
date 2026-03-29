'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Loader2, RefreshCw } from 'lucide-react'
import { PostCard } from './post-card'
import { Button } from '@/components/ui/button'
import { useSocket } from '@/components/socket-provider'
import { SOCKET_EVENTS } from '@/lib/socket'

interface FeedClientProps {
  initialPosts: any[]
}

export function FeedClient({ initialPosts }: FeedClientProps) {
  const { data: session } = useSession()
  const { socket } = useSocket()
  const [posts, setPosts] = useState(initialPosts)
  const [isLoading, setIsLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  useEffect(() => {
    if (!socket) return

    socket.on(SOCKET_EVENTS.POST_LIKED, ({ postId, likeCount }: any) => {
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, likeCount } : p))
      )
    })

    socket.on(SOCKET_EVENTS.NEW_COMMENT, ({ postId }: any) => {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, _count: { ...p._count, comments: p._count.comments + 1 } } : p
        )
      )
    })

    return () => {
      socket.off(SOCKET_EVENTS.POST_LIKED)
      socket.off(SOCKET_EVENTS.NEW_COMMENT)
    }
  }, [socket])

  async function loadMore() {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/posts?page=${page + 1}`)
      const data = await res.json()
      if (data.posts.length < 20) setHasMore(false)
      setPosts((prev) => [...prev, ...data.posts])
      setPage((p) => p + 1)
    } finally {
      setIsLoading(false)
    }
  }

  if (posts.length === 0) {
    return (
      <div className="rounded-xl border bg-white p-12 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
          <RefreshCw className="h-8 w-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900">No posts yet</h3>
        <p className="mt-2 text-sm text-gray-500">
          Follow businesses to see their updates in your feed
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} currentUserId={session?.user?.id} />
      ))}

      {hasMore && (
        <div className="flex justify-center py-4">
          <Button variant="outline" onClick={loadMore} disabled={isLoading}>
            {isLoading ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Loading...</>
            ) : (
              'Load More'
            )}
          </Button>
        </div>
      )}
    </div>
  )
}
