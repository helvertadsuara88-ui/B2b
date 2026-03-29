'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Bookmark,
  ExternalLink,
  BadgeCheck,
  ShoppingCart,
} from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { formatRelativeTime, formatCurrency } from '@/lib/utils'

interface PostCardProps {
  post: {
    id: string
    content: string
    images: string[]
    type: string
    likeCount: number
    commentCount: number
    createdAt: string
    business: {
      id: string
      name: string
      slug: string
      logo: string | null
      isVerified: boolean
    }
    postProducts: Array<{
      product: {
        id: string
        name: string
        price: number
        images: string[]
        slug: string
      }
    }>
    _count: { comments: number; likes: number }
  }
  currentUserId?: string
}

export function PostCard({ post, currentUserId }: PostCardProps) {
  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(post.likeCount)
  const [saved, setSaved] = useState(false)

  async function toggleLike() {
    const newLiked = !liked
    setLiked(newLiked)
    setLikeCount((c) => (newLiked ? c + 1 : c - 1))
    await fetch(`/api/posts/${post.id}/like`, {
      method: newLiked ? 'POST' : 'DELETE',
    })
  }

  const postTypeLabel = {
    UPDATE: null,
    PRODUCT_SHOWCASE: 'Product Showcase',
    PROMOTION: 'Promotion',
    EVENT: 'Event',
    JOB_LISTING: 'Job Listing',
  }[post.type]

  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-md">
      <CardContent className="p-0">
        {/* Header */}
        <div className="flex items-start justify-between p-4">
          <div className="flex items-center gap-3">
            <Link href={`/business/${post.business.slug}`}>
              <Avatar className="h-11 w-11">
                <AvatarImage src={post.business.logo ?? ''} />
                <AvatarFallback>{post.business.name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
            </Link>
            <div>
              <div className="flex items-center gap-1.5">
                <Link
                  href={`/business/${post.business.slug}`}
                  className="font-semibold text-gray-900 hover:underline"
                >
                  {post.business.name}
                </Link>
                {post.business.isVerified && (
                  <BadgeCheck className="h-4 w-4 text-brand-600" />
                )}
                {postTypeLabel && (
                  <Badge variant="info" className="text-xs">{postTypeLabel}</Badge>
                )}
              </div>
              <p className="text-xs text-gray-500">{formatRelativeTime(post.createdAt)}</p>
            </div>
          </div>
          <button className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 transition-colors">
            <MoreHorizontal className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="px-4 pb-3">
          <p className="text-gray-800 leading-relaxed whitespace-pre-wrap line-clamp-3">
            {post.content}
          </p>
        </div>

        {/* Images */}
        {post.images.length > 0 && (
          <div className={`grid gap-1 ${post.images.length > 1 ? 'grid-cols-2' : ''}`}>
            {post.images.slice(0, 4).map((img, i) => (
              <div key={i} className="relative aspect-video">
                <Image
                  src={img}
                  alt="Post image"
                  fill
                  className="object-cover"
                />
                {post.images.length > 4 && i === 3 && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white font-semibold text-xl">
                    +{post.images.length - 4}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Product Attachments */}
        {post.postProducts.length > 0 && (
          <div className="mx-4 mb-3 overflow-x-auto">
            <div className="flex gap-3 pb-1">
              {post.postProducts.map(({ product }) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className="flex-shrink-0 w-48 rounded-lg border overflow-hidden hover:border-brand-300 transition-colors"
                >
                  {product.images[0] && (
                    <div className="relative aspect-video">
                      <Image src={product.images[0]} alt={product.name} fill className="object-cover" />
                    </div>
                  )}
                  <div className="p-2">
                    <p className="text-xs font-medium text-gray-900 line-clamp-1">{product.name}</p>
                    <p className="text-sm font-bold text-brand-600">{formatCurrency(product.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between border-t px-4 py-2">
          <div className="flex gap-1">
            <button
              onClick={toggleLike}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                liked ? 'text-red-500 bg-red-50' : 'text-gray-500 hover:bg-gray-50 hover:text-red-500'
              }`}
            >
              <Heart className={`h-4 w-4 ${liked ? 'fill-current' : ''}`} />
              <span>{likeCount > 0 ? likeCount : ''}</span>
            </button>
            <Link
              href={`/feed/post/${post.id}`}
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-brand-600 transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{post._count.comments > 0 ? post._count.comments : ''}</span>
            </Link>
            <button className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-brand-600 transition-colors">
              <Share2 className="h-4 w-4" />
            </button>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setSaved(!saved)}
              className={`rounded-lg p-2 text-sm transition-colors ${
                saved ? 'text-brand-600 bg-brand-50' : 'text-gray-400 hover:bg-gray-50'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
            </button>
            {post.postProducts.length > 0 && (
              <Link
                href={`/products/${post.postProducts[0]?.product.slug}`}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium bg-brand-600 text-white hover:bg-brand-700 transition-colors"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                Buy Now
              </Link>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
