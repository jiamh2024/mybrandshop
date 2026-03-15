'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { useState } from 'react'
import useSWR from 'swr'
import { productAPI } from '@/lib/api'
import ProductCard from '@/components/products/ProductCard'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { SlidersHorizontal, X } from 'lucide-react'

export default function ProductsPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [showFilters, setShowFilters] = useState(false)

  const category = searchParams.get('category') || undefined
  const brand = searchParams.get('brand') || undefined
  const page = parseInt(searchParams.get('page') || '1')
  const sort = searchParams.get('sort') || '-createdAt'
  const minPrice = searchParams.get('minPrice') || undefined
  const maxPrice = searchParams.get('maxPrice') || undefined

  const { data, error, isLoading } = useSWR(
    [`/products-list`, category, brand, page, sort, minPrice, maxPrice],
    async () => {
      const res = await productAPI.getProducts({
        category,
        brand,
        page,
        limit: 12,
        sort,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
      })
      return res.data.data
    }
  )

  const handleFilterChange = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    params.delete('page') // 重置页码
    router.push(`/products?${params.toString()}`)
  }

  const clearFilters = () => {
    router.push('/products')
  }

  const hasActiveFilters = category || brand || minPrice || maxPrice

  return (
    <div className="container py-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Filters Sidebar */}
        <aside className={`md:w-64 space-y-6 ${showFilters ? 'block' : 'hidden md:block'}`}>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">筛选</h2>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="h-4 w-4 mr-1" />
                清除
              </Button>
            )}
          </div>

          {/* Category Filter */}
          <div>
            <h3 className="text-sm font-medium mb-2">分类</h3>
            <Select value={category || 'all'} onValueChange={(v) => handleFilterChange('category', v === 'all' ? null : v)}>
              <SelectTrigger>
                <SelectValue placeholder="全部分类" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部分类</SelectItem>
                <SelectItem value="电子产品">电子产品</SelectItem>
                <SelectItem value="电脑办公">电脑办公</SelectItem>
                <SelectItem value="智能穿戴">智能穿戴</SelectItem>
                <SelectItem value="影音娱乐">影音娱乐</SelectItem>
                <SelectItem value="摄影摄像">摄影摄像</SelectItem>
                <SelectItem value="服饰箱包">服饰箱包</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Price Range */}
          <div>
            <h3 className="text-sm font-medium mb-2">价格区间</h3>
            <div className="space-y-2">
              <Select value={minPrice || '0'} onValueChange={(v) => handleFilterChange('minPrice', v === '0' ? null : v)}>
                <SelectTrigger>
                  <SelectValue placeholder="最低价" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">¥0</SelectItem>
                  <SelectItem value="100">¥100</SelectItem>
                  <SelectItem value="500">¥500</SelectItem>
                  <SelectItem value="1000">¥1000</SelectItem>
                  <SelectItem value="5000">¥5000</SelectItem>
                </SelectContent>
              </Select>
              <Select value={maxPrice || '10000'} onValueChange={(v) => handleFilterChange('maxPrice', v === '10000' ? null : v)}>
                <SelectTrigger>
                  <SelectValue placeholder="最高价" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="100">¥100</SelectItem>
                  <SelectItem value="500">¥500</SelectItem>
                  <SelectItem value="1000">¥1000</SelectItem>
                  <SelectItem value="5000">¥5000</SelectItem>
                  <SelectItem value="10000">¥10000+</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          {/* Toolbar */}
          <div className="flex items-center justify-between mb-6">
            <Button
              variant="outline"
              className="md:hidden"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              筛选
            </Button>

            <div className="ml-auto flex items-center gap-2">
              <span className="text-sm text-muted-foreground">排序：</span>
              <Select value={sort} onValueChange={(v) => handleFilterChange('sort', v)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="-createdAt">最新上架</SelectItem>
                  <SelectItem value="-sales">销量优先</SelectItem>
                  <SelectItem value="price">价格从低到高</SelectItem>
                  <SelectItem value="-price">价格从高到低</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Products */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <div className="aspect-square bg-muted rounded-lg animate-pulse" />
                  <div className="h-4 bg-muted rounded animate-pulse" />
                  <div className="h-4 w-1/2 bg-muted rounded animate-pulse" />
                </div>
              ))}
            </div>
          ) : error || !data?.products?.length ? (
            <div className="text-center py-12 text-muted-foreground">
              暂无产品
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.products.map((product: any) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {data.pagination.pages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  <Button
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => handleFilterChange('page', (page - 1).toString())}
                  >
                    上一页
                  </Button>
                  <span className="flex items-center px-4 text-sm">
                    第 {page} 页 / 共 {data.pagination.pages} 页
                  </span>
                  <Button
                    variant="outline"
                    disabled={page >= data.pagination.pages}
                    onClick={() => handleFilterChange('page', (page + 1).toString())}
                  >
                    下一页
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
