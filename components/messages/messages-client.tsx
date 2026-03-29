'use client'

import { useState, useEffect, useRef } from 'react'
import { Send, Search, MessageSquare, Loader2 } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatRelativeTime } from '@/lib/utils'
import { useSocket } from '@/components/socket-provider'
import { SOCKET_EVENTS } from '@/lib/socket'

interface MessagesClientProps {
  initialConversations: any[]
  currentUserId: string
}

export function MessagesClient({ initialConversations, currentUserId }: MessagesClientProps) {
  const { socket } = useSocket()
  const [conversations, setConversations] = useState(initialConversations)
  const [selectedConv, setSelectedConv] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [isLoadingMessages, setIsLoadingMessages] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!socket) return
    socket.on(SOCKET_EVENTS.RECEIVE_MESSAGE, (message: any) => {
      if (selectedConv?.userId === message.senderId) {
        setMessages((prev) => [...prev, message])
      }
      setConversations((prev) =>
        prev.map((c) =>
          c.userId === message.senderId
            ? { ...c, lastMessage: message, unreadCount: c.unreadCount + 1 }
            : c
        )
      )
    })
    return () => { socket.off(SOCKET_EVENTS.RECEIVE_MESSAGE) }
  }, [socket, selectedConv])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function selectConversation(conv: any) {
    setSelectedConv(conv)
    setIsLoadingMessages(true)
    try {
      const res = await fetch(`/api/messages/${conv.userId}`)
      const data = await res.json()
      setMessages(data.messages)
      setConversations((prev) =>
        prev.map((c) => (c.userId === conv.userId ? { ...c, unreadCount: 0 } : c))
      )
    } finally {
      setIsLoadingMessages(false)
    }
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault()
    if (!newMessage.trim() || !selectedConv || isSending) return
    setIsSending(true)
    const content = newMessage
    setNewMessage('')

    const tempMsg = {
      id: Date.now().toString(),
      senderId: currentUserId,
      receiverId: selectedConv.userId,
      content,
      createdAt: new Date().toISOString(),
      isRead: false,
    }
    setMessages((prev) => [...prev, tempMsg])

    try {
      await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receiverId: selectedConv.userId, content }),
      })
      socket?.emit(SOCKET_EVENTS.SEND_MESSAGE, { receiverId: selectedConv.userId, content })
    } finally {
      setIsSending(false)
    }
  }

  const displayName = (conv: any) => conv.user.business?.name ?? conv.user.name
  const displayImage = (conv: any) => conv.user.business?.logo ?? conv.user.image

  return (
    <div className="flex h-full w-full">
      {/* Conversations List */}
      <div className="flex w-80 flex-shrink-0 flex-col border-r bg-white">
        <div className="border-b p-4">
          <h2 className="mb-3 text-xl font-bold text-gray-900">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input placeholder="Search conversations..." className="pl-9 bg-gray-50" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <MessageSquare className="mx-auto mb-2 h-8 w-8" />
              <p className="text-sm">No conversations yet</p>
            </div>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.userId}
                onClick={() => selectConversation(conv)}
                className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50 ${
                  selectedConv?.userId === conv.userId ? 'bg-brand-50' : ''
                }`}
              >
                <div className="relative flex-shrink-0">
                  <Avatar className="h-11 w-11">
                    <AvatarImage src={displayImage(conv) ?? ''} />
                    <AvatarFallback className="text-xs">
                      {displayName(conv).slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-400" />
                </div>
                <div className="flex-1 overflow-hidden">
                  <div className="flex items-baseline justify-between">
                    <span className="truncate text-sm font-semibold text-gray-900">
                      {displayName(conv)}
                    </span>
                    <span className="ml-2 flex-shrink-0 text-xs text-gray-400">
                      {formatRelativeTime(conv.lastMessage.createdAt)}
                    </span>
                  </div>
                  <p className="truncate text-xs text-gray-500">{conv.lastMessage.content}</p>
                </div>
                {conv.unreadCount > 0 && (
                  <Badge className="h-5 min-w-5 flex-shrink-0 rounded-full p-0 text-xs">
                    {conv.unreadCount}
                  </Badge>
                )}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className="flex flex-1 flex-col">
        {selectedConv ? (
          <>
            {/* Chat Header */}
            <div className="flex items-center gap-3 border-b bg-white px-6 py-4">
              <Avatar className="h-10 w-10">
                <AvatarImage src={displayImage(selectedConv) ?? ''} />
                <AvatarFallback>{displayName(selectedConv).slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-gray-900">{displayName(selectedConv)}</p>
                <p className="text-xs text-green-500">Online</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto bg-gray-50 p-4 space-y-3">
              {isLoadingMessages ? (
                <div className="flex h-full items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.senderId === currentUserId ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs rounded-2xl px-4 py-2.5 text-sm ${
                        msg.senderId === currentUserId
                          ? 'rounded-br-sm bg-brand-600 text-white'
                          : 'rounded-bl-sm bg-white shadow-sm text-gray-900'
                      }`}
                    >
                      <p className="leading-relaxed">{msg.content}</p>
                      <p className={`mt-1 text-xs ${msg.senderId === currentUserId ? 'text-brand-200' : 'text-gray-400'}`}>
                        {formatRelativeTime(msg.createdAt)}
                      </p>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={sendMessage} className="flex items-center gap-3 border-t bg-white px-4 py-3">
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1"
                autoComplete="off"
              />
              <Button type="submit" size="icon" disabled={!newMessage.trim() || isSending}>
                {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </form>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center bg-gray-50 text-gray-500">
            <MessageSquare className="h-16 w-16 mb-4 text-gray-200" />
            <h3 className="text-lg font-semibold text-gray-700">Select a conversation</h3>
            <p className="mt-1 text-sm">Choose a conversation to start messaging</p>
          </div>
        )}
      </div>
    </div>
  )
}
