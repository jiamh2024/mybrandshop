'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/store/cartStore'
import { useToast } from '@/hooks/use-toast'

interface Product {
  _id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  coverImage: string
  stock: number
  sales: number
  rating: number
  status: string
}

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const { toast } = useToast()
  const addItem = useCartStore((state) => state.addItem)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (product.stock <= 0) {
      toast({
        title: '库存不足',
        description: '该商品暂时缺货',
        variant: 'destructive',
      })
      return
    }

    addItem({
      productId: product._id,
      productName: product.name,
      productImage: product.coverImage,
      price: product.price,
      quantity: 1,
      sku: `${product._id}-default`,
    })

    toast({
      title: '已加入购物车',
      description: product.name,
    })
  }

  const isOutOfStock = product.stock <= 0 || product.status === 'out_of_stock'
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0

  return (
    <Link href={`/products/${product._id}`}>
      <div className="group relative bg-card rounded-lg border overflow-hidden hover:shadow-lg transition-all">
        {/* Image */}
        <div className="aspect-square relative bg-muted">
          {product.coverImage ? (
            <Image
              src={product.coverImage}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <span className="text-4xl">📦</span>
            </div>
          )}

          {/* Discount Badge */}
          {discount > 0 && (
            <div className="absolute top-2 left-2 bg-destructive text-destructive-foreground text-xs font-bold px-2 py-1 rounded">
              -{discount}%
            </div>
          )}

          {/* Out of Stock Overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="text-white font-semibold">缺货</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          <h3 className="font-medium line-clamp-2 h-12">{product.name}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {product.description}
          </p>

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-primary">
              ¥{product.price.toFixed(2)}
            </span>
            {product.originalPrice && (
              <span className="text-sm text-muted-foreground line-through">
                ¥{product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          {/* Sales & Rating */}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>已售 {product.sales}</span>
            {product.rating > 0 && (
              <span className="flex items-center gap-1">
                <span>⭐</span>
                {product.rating.toFixed(1)}
              </span>
            )}
          </div>

          {/* Add to Cart Button */}
          <Button
            className="w-full mt-2"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            {isOutOfStock ? '缺货' : '加入购物车'}
          </Button>
        </div>
      </div>
    </Link>
  )
}
