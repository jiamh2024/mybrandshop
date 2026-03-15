'use client'

import useSWR from 'swr'
import { productAPI } from '@/lib/api'
import ProductCard from './ProductCard'
import { Skeleton } from '@/components/ui/skeleton'

interface ProductListProps {
  category?: string
  brand?: string
  limit?: number
}

export default function ProductList({ category, brand, limit = 12 }: ProductListProps) {
  const { data, error, isLoading } = useSWR(
    ['/products', category, brand, limit],
    async () => {
      const res = await productAPI.getProducts({
        category,
        brand,
        limit,
        sort: '-sales',
      })
      return res.data.data
    }
  )

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: limit }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-square rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    )
  }

  if (error || !data?.products?.length) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        暂无产品
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {data.products.map((product: any) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  )
}
