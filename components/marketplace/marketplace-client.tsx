'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Search, SlidersHorizontal, Grid3x3, List, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ProductCard } from './product-card'
import { Separator } from '@/components/ui/separator'

interface MarketplaceClientProps {
  initialProducts: any[]
  categories: Array<{ name: string; count: number }>
  total: number
  pages: number
  currentPage: number
}

export function MarketplaceClient({
  initialProducts,
  categories,
  total,
  pages,
  currentPage,
}: MarketplaceClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('search') ?? '')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') ?? '')
  const [showFilters, setShowFilters] = useState(false)

  function applySearch(e: React.FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (selectedCategory) params.set('category', selectedCategory)
    router.push(`/marketplace?${params}`)
  }

  function selectCategory(cat: string) {
    const newCat = selectedCategory === cat ? '' : cat
    setSelectedCategory(newCat)
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (newCat) params.set('category', newCat)
    router.push(`/marketplace?${params}`)
  }

  return (
    <div className="flex gap-6">
      {/* Filters Sidebar */}
      <aside className="hidden w-56 flex-shrink-0 lg:block">
        <div className="sticky top-6 rounded-xl border bg-white p-4">
          <h3 className="font-semibold text-gray-900">Categories</h3>
          <div className="mt-3 space-y-1">
            {categories.map((cat) => (
              <button
                key={cat.name}
                onClick={() => selectCategory(cat.name)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                  selectedCategory === cat.name
                    ? 'bg-brand-50 font-medium text-brand-700'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <span>{cat.name}</span>
                <span className="text-xs text-gray-400">{cat.count}</span>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1">
        {/* Search & Controls */}
        <div className="mb-4 flex items-center gap-3">
          <form onSubmit={applySearch} className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="pl-9"
            />
          </form>
          <Button
            variant="outline"
            size="icon"
            className="lg:hidden"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
          <div className="flex rounded-lg border overflow-hidden">
            <button
              className={`p-2 ${viewMode === 'grid' ? 'bg-brand-600 text-white' : 'text-gray-400 hover:bg-gray-50'}`}
              onClick={() => setViewMode('grid')}
            >
              <Grid3x3 className="h-4 w-4" />
            </button>
            <button
              className={`p-2 ${viewMode === 'list' ? 'bg-brand-600 text-white' : 'text-gray-400 hover:bg-gray-50'}`}
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Active filters */}
        {(selectedCategory || search) && (
          <div className="mb-4 flex flex-wrap gap-2">
            {selectedCategory && (
              <Badge variant="secondary" className="gap-1">
                {selectedCategory}
                <button onClick={() => selectCategory(selectedCategory)}>
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {search && (
              <Badge variant="secondary" className="gap-1">
                "{search}"
                <button onClick={() => { setSearch(''); router.push('/marketplace') }}>
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
          </div>
        )}

        {/* Products Grid */}
        {initialProducts.length === 0 ? (
          <div className="rounded-xl border bg-white p-12 text-center">
            <p className="text-gray-500">No products found. Try a different search.</p>
          </div>
        ) : (
          <div className={
            viewMode === 'grid'
              ? 'grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4'
              : 'space-y-3'
          }>
            {initialProducts.map((product) => (
              <ProductCard key={product.id} product={product} viewMode={viewMode} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => {
                  const params = new URLSearchParams(searchParams)
                  params.set('page', String(p))
                  router.push(`/marketplace?${params}`)
                }}
                className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                  p === currentPage
                    ? 'bg-brand-600 text-white'
                    : 'border text-gray-600 hover:bg-gray-50'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
