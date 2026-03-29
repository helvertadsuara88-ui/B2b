'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { Image as ImageIcon, Video, Package, Smile, Loader2 } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'

export function CreatePostCard() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const [isExpanded, setIsExpanded] = useState(false)
  const [content, setContent] = useState('')
  const [isPosting, setIsPosting] = useState(false)

  async function handlePost() {
    if (!content.trim()) return
    setIsPosting(true)
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      if (!res.ok) throw new Error('Failed to post')
      setContent('')
      setIsExpanded(false)
      toast({ title: 'Posted!', description: 'Your post is now live on the feed.' })
    } catch {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to create post' })
    } finally {
      setIsPosting(false)
    }
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex gap-3">
          <Avatar className="h-10 w-10 flex-shrink-0">
            <AvatarImage src={session?.user?.image ?? ''} />
            <AvatarFallback>{session?.user?.name?.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            {!isExpanded ? (
              <button
                onClick={() => setIsExpanded(true)}
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-left text-sm text-gray-500 hover:bg-gray-100 transition-colors"
              >
                Share an update with the B2B community...
              </button>
            ) : (
              <Textarea
                placeholder="What's happening in your business today?"
                className="min-h-[100px] resize-none border-gray-200"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                autoFocus
              />
            )}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t pt-3">
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" className="text-gray-500 gap-1.5">
              <ImageIcon className="h-4 w-4 text-green-500" />
              <span className="hidden sm:inline text-xs">Photo</span>
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-500 gap-1.5">
              <Video className="h-4 w-4 text-blue-500" />
              <span className="hidden sm:inline text-xs">Video</span>
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-500 gap-1.5">
              <Package className="h-4 w-4 text-orange-500" />
              <span className="hidden sm:inline text-xs">Product</span>
            </Button>
          </div>
          {isExpanded && (
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => { setIsExpanded(false); setContent('') }}>
                Cancel
              </Button>
              <Button size="sm" onClick={handlePost} disabled={!content.trim() || isPosting}>
                {isPosting && <Loader2 className="h-3 w-3 animate-spin" />}
                Post
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
