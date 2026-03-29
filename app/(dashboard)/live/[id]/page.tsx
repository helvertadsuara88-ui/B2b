'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Send, Users, Heart, Share2, ShoppingCart, ArrowLeft, X } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useSocket } from '@/components/socket-provider'
import { SOCKET_EVENTS } from '@/lib/socket'
import { formatNumber, formatRelativeTime } from '@/lib/utils'
import Link from 'next/link'

export default function LiveViewerPage() {
  const { id } = useParams()
  const { data: session } = useSession()
  const { socket } = useSocket()
  const router = useRouter()
  const [session2, setSession2] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [viewerCount, setViewerCount] = useState(0)
  const [newMessage, setNewMessage] = useState('')
  const [reactions, setReactions] = useState<string[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch(`/api/live/${id}`)
      .then((r) => r.json())
      .then(setSession2)
  }, [id])

  useEffect(() => {
    if (!socket || !id) return
    socket.emit(SOCKET_EVENTS.JOIN_LIVE, { liveSessionId: id })

    socket.on(SOCKET_EVENTS.LIVE_CHAT_MESSAGE, (msg: any) => {
      setMessages((prev) => [...prev.slice(-99), msg])
    })
    socket.on(SOCKET_EVENTS.LIVE_VIEWER_COUNT, ({ count }: any) => setViewerCount(count))
    socket.on(SOCKET_EVENTS.LIVE_ENDED, () => {
      router.push('/live')
    })

    return () => {
      socket.emit(SOCKET_EVENTS.LEAVE_LIVE, { liveSessionId: id })
      socket.off(SOCKET_EVENTS.LIVE_CHAT_MESSAGE)
      socket.off(SOCKET_EVENTS.LIVE_VIEWER_COUNT)
      socket.off(SOCKET_EVENTS.LIVE_ENDED)
    }
  }, [socket, id, router])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function sendMessage(e: React.FormEvent) {
    e.preventDefault()
    if (!newMessage.trim() || !socket) return
    socket.emit(SOCKET_EVENTS.LIVE_CHAT_MESSAGE, {
      liveSessionId: id,
      content: newMessage,
      userName: session?.user?.name,
      userImage: session?.user?.image,
    })
    setNewMessage('')
  }

  function sendReaction(emoji: string) {
    setReactions((prev) => [...prev, emoji])
    setTimeout(() => setReactions((prev) => prev.slice(1)), 2000)
  }

  if (!session2) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center text-gray-500">Loading live session...</div>
      </div>
    )
  }

  if (session2.status === 'ENDED') {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-900">This session has ended</h2>
          <Link href="/live" className="mt-4 block text-brand-600 hover:underline">Browse other sessions</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-gray-900">
      {/* Video Area */}
      <div className="relative flex-1">
        {/* Back button */}
        <Link href="/live" className="absolute left-4 top-4 z-10 flex items-center gap-2 rounded-lg bg-black/50 px-3 py-2 text-sm text-white hover:bg-black/70 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>

        {/* Live badge */}
        <div className="absolute right-4 top-4 z-10 flex items-center gap-3">
          <Badge variant="live" className="px-3 py-1">● LIVE</Badge>
          <div className="flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1.5 text-sm text-white">
            <Users className="h-4 w-4" />
            {formatNumber(viewerCount)}
          </div>
        </div>

        {/* Video Placeholder */}
        <div className="flex h-full items-center justify-center bg-gray-900">
          <div className="text-center text-white">
            <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-gray-800">
              <Avatar className="h-20 w-20">
                <AvatarImage src={session2.business?.logo ?? ''} />
                <AvatarFallback className="text-2xl">{session2.business?.name?.slice(0, 2)}</AvatarFallback>
              </Avatar>
            </div>
            <h2 className="text-2xl font-bold">{session2.title}</h2>
            <p className="mt-2 text-gray-400">{session2.business?.name}</p>
            <p className="mt-4 text-sm text-gray-500">
              {session2.status === 'SCHEDULED' ? 'Session has not started yet' : 'Stream loading...'}
            </p>
          </div>
        </div>

        {/* Floating reactions */}
        <div className="absolute bottom-20 right-4 flex flex-col-reverse gap-1 pointer-events-none">
          {reactions.map((r, i) => (
            <div key={i} className="animate-bounce text-2xl">{r}</div>
          ))}
        </div>

        {/* Reaction buttons */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3">
          {['❤️', '🔥', '👏', '😍', '💰'].map((emoji) => (
            <button
              key={emoji}
              onClick={() => sendReaction(emoji)}
              className="rounded-full bg-black/50 px-3 py-2 text-xl hover:bg-black/70 transition-colors"
            >
              {emoji}
            </button>
          ))}
        </div>

        {/* Session info overlay */}
        <div className="absolute bottom-16 left-4 right-4">
          <div className="rounded-xl bg-black/60 p-3">
            <h3 className="font-bold text-white">{session2.title}</h3>
            {session2.description && (
              <p className="mt-1 text-sm text-gray-300 line-clamp-2">{session2.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* Chat Sidebar */}
      <div className="flex w-80 flex-shrink-0 flex-col bg-gray-950">
        <div className="border-b border-gray-800 p-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={session2.business?.logo ?? ''} />
              <AvatarFallback>{session2.business?.name?.slice(0, 2)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="font-semibold text-white">{session2.business?.name}</p>
            </div>
            <Button size="sm" variant="outline" className="border-gray-700 text-white hover:bg-gray-800">
              Follow
            </Button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-hide">
          {messages.length === 0 && (
            <p className="py-4 text-center text-sm text-gray-500">Be the first to comment!</p>
          )}
          {messages.map((msg, i) => (
            <div key={i} className="flex gap-2">
              <Avatar className="h-7 w-7 flex-shrink-0">
                <AvatarImage src={msg.userImage ?? ''} />
                <AvatarFallback className="text-xs">{msg.userName?.slice(0, 1)}</AvatarFallback>
              </Avatar>
              <div>
                <span className="text-xs font-semibold text-brand-400">{msg.userName} </span>
                <span className="text-sm text-gray-300">{msg.content}</span>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Share cart area */}
        <div className="border-t border-gray-800 p-3">
          <div className="mb-2 flex gap-2">
            <Button size="sm" className="flex-1 bg-brand-600 hover:bg-brand-700">
              <ShoppingCart className="h-3.5 w-3.5" />
              Shop Now
            </Button>
            <Button size="sm" variant="outline" className="border-gray-700 text-white hover:bg-gray-800">
              <Share2 className="h-3.5 w-3.5" />
            </Button>
          </div>
          <form onSubmit={sendMessage} className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Say something..."
              className="flex-1 border-gray-700 bg-gray-800 text-white placeholder:text-gray-500 focus-visible:ring-brand-500"
            />
            <Button type="submit" size="icon" disabled={!newMessage.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
