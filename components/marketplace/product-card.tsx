'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Star, BadgeCheck, ShoppingCart, MessageCircle, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { formatCurrency } from '@/lib/utils'

interface ProductCardProps {
  product: {
    id: string
    name: string
    slug: string
    price: number
    comparePrice: number | null
    images: string[]
    category: string
    minOrder: number
    unit: string
    rating: number
    reviewCount: number
    isFeatured: boolean
    business: {
      name: string
      slug: string
      logo: string | null
      isVerified: boolean
      country: string | null
    }
  }
  viewMode: 'grid' | 'list'
}

export function ProductCard({ product, viewMode }: ProductCardProps) {
  const discount = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : null

  if (viewMode === 'list') {
    return (
      <div className="flex gap-4 rounded-xl border bg-white p-4 hover:shadow-md transition-shadow">
        <Link href={`/products/${product.slug}`} className="flex-shrink-0">
          <div className="relative h-24 w-24 overflow-hidden rounded-lg bg-gray-100">
            {product.images[0] ? (
              <Image src={product.images[0]} alt={product.name} fill className="object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Package className="h-8 w-8 text-gray-300" />
              </div>
            )}
          </div>
        </Link>
        <div className="flex flex-1 items-center gap-4">
          <div className="flex-1">
            <Link href={`/products/${product.slug}`} className="font-semibold text-gray-900 hover:underline">
              {product.name}
            </Link>
            <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
              <Link href={`/business/${product.business.slug}`} className="flex items-center gap-1 hover:underline">
                {product.business.name}
                {product.business.isVerified && <BadgeCheck className="h-3.5 w-3.5 text-brand-600" />}
              </Link>
              {product.business.country && <span>· {product.business.country}</span>}
            </div>
            <p className="mt-1 text-xs text-gray-400">
              Min. order: {product.minOrder} {product.unit}
            </p>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-gray-900">{formatCurrency(product.price)}</div>
            {product.comparePrice && (
              <div className="text-sm text-gray-400 line-through">{formatCurrency(product.comparePrice)}</div>
            )}
            <div className="mt-2 flex gap-2">
              <Button size="sm" variant="outline">
                <MessageCircle className="h-3.5 w-3.5" />
                Inquire
              </Button>
              <Button size="sm">
                <ShoppingCart className="h-3.5 w-3.5" />
                Order
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="group overflow-hidden rounded-xl border bg-white transition-shadow hover:shadow-lg">
      {/* Product Image */}
      <Link href={`/products/${product.slug}`}>
        <div className="relative aspect-square bg-gray-100">
          {product.images[0] ? (
            <Image src={product.images[0]} alt={product.name} fill className="object-cover transition-transform group-hover:scale-105" />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Package className="h-12 w-12 text-gray-300" />
            </div>
          )}
          {product.isFeatured && (
            <Badge className="absolute left-2 top-2" variant="default">Featured</Badge>
          )}
          {discount && discount > 0 && (
            <Badge className="absolute right-2 top-2 bg-red-500 text-white border-0">-{discount}%</Badge>
          )}
        </div>
      </Link>

      {/* Content */}
      <div className="p-3">
        <Badge variant="secondary" className="mb-2 text-xs">{product.category}</Badge>
        <Link href={`/products/${product.slug}`}>
          <h3 className="line-clamp-2 text-sm font-semibold text-gray-900 hover:text-brand-600 transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Price */}
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-bold text-gray-900">{formatCurrency(product.price)}</span>
          {product.comparePrice && (
            <span className="text-sm text-gray-400 line-through">{formatCurrency(product.comparePrice)}</span>
          )}
        </div>
        <p className="text-xs text-gray-400">Min. {product.minOrder} {product.unit}(s)</p>

        {/* Rating */}
        {product.reviewCount > 0 && (
          <div className="mt-1.5 flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-medium">{product.rating.toFixed(1)}</span>
            <span className="text-xs text-gray-400">({product.reviewCount})</span>
          </div>
        )}

        {/* Supplier */}
        <div className="mt-3 flex items-center justify-between border-t pt-3">
          <Link href={`/business/${product.business.slug}`} className="flex items-center gap-1.5 hover:underline">
            <Avatar className="h-5 w-5">
              <AvatarImage src={product.business.logo ?? ''} />
              <AvatarFallback className="text-[10px]">{product.business.name.slice(0, 1)}</AvatarFallback>
            </Avatar>
            <span className="text-xs text-gray-600 truncate max-w-20">{product.business.name}</span>
            {product.business.isVerified && <BadgeCheck className="h-3 w-3 text-brand-600" />}
          </Link>
          <Button size="sm" className="h-7 text-xs px-2">
            <ShoppingCart className="h-3 w-3" />
            Order
          </Button>
        </div>
      </div>
    </div>
  )
}
