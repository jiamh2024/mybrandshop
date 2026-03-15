'use client'

import { useParams, useRouter } from 'next/navigation'
import useSWR from 'swr'
import { useState } from 'react'
import { productAPI } from '@/lib/api'
import { useCartStore } from '@/store/cartStore'
import { useToast } from '@/hooks/use-toast'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ShoppingCart, ChevronLeft, Truck, Shield, RotateCcw } from 'lucide-react'
import Link from 'next/link'

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const addItem = useCartStore((state) => state.addItem)
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)

  const { data, error, isLoading } = useSWR(
    params.id ? `/product/${params.id}` : null,
    async () => {
      const res = await productAPI.getProduct(params.id as string)
      return res.data.data
    }
  )

  const handleAddToCart = () => {
    if (!data) return

    if (data.stock <= 0) {
      toast({
        title: '库存不足',
        description: '该商品暂时缺货',
        variant: 'destructive',
      })
      return
    }

    addItem({
      productId: data._id,
      productName: data.name,
      productImage: data.coverImage,
      price: data.price,
      quantity,
      sku: `${data._id}-default`,
    })

    toast({
      title: '已加入购物车',
      description: `¥${(data.price * quantity).toFixed(2)}`,
    })
  }

  const handleBuyNow = () => {
    handleAddToCart()
    router.push('/cart')
  }

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="grid md:grid-cols-2 gap-8">
          <Skeleton className="aspect-square rounded-lg" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="container py-8 text-center text-muted-foreground">
        产品不存在或已下架
      </div>
    )
  }

  const allImages = [data.coverImage, ...(data.images || [])].filter(Boolean)
  const discount = data.originalPrice
    ? Math.round((1 - data.price / data.originalPrice) * 100)
    : 0

  return (
    <div className="container py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link href="/" className="hover:text-foreground">首页</Link>
        <ChevronLeft className="h-4 w-4 rotate-180" />
        <Link href="/products" className="hover:text-foreground">产品</Link>
        <ChevronLeft className="h-4 w-4 rotate-180" />
        <span className="text-foreground">{data.name}</span>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Images and Video */}
        <div className="space-y-4">
          {/* Main Image */}
          <div className="aspect-square relative rounded-lg overflow-hidden bg-muted">
            {selectedImage === 0 && data.video ? (
              <video
                src={data.video}
                controls
                className="w-full h-full object-cover"
              />
            ) : (
              allImages[selectedImage] ? (
                <Image
                  src={allImages[selectedImage]}
                  alt={data.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <span className="text-6xl">📦</span>
                </div>
              )
            )}
            {discount > 0 && (
              <div className="absolute top-4 left-4 bg-destructive text-destructive-foreground text-sm font-bold px-3 py-1 rounded">
                -{discount}%
              </div>
            )}
          </div>

          {/* Thumbnails */}
          <div className="grid grid-cols-5 gap-2">
            {/* Video thumbnail */}
            {data.video && (
              <button
                onClick={() => setSelectedImage(0)}
                className={`aspect-square rounded-md overflow-hidden border-2 transition-colors ${
                  selectedImage === 0 ? 'border-primary' : 'border-transparent'
                }`}
              >
                <div className="w-full h-full bg-muted flex items-center justify-center">
                  <span className="text-2xl">🎬</span>
                </div>
              </button>
            )}
            {/* Image thumbnails */}
            {allImages.map((img: string, i: number) => (
              <button
                key={i}
                onClick={() => setSelectedImage(data.video ? i + 1 : i)}
                className={`aspect-square rounded-md overflow-hidden border-2 transition-colors ${
                  selectedImage === (data.video ? i + 1 : i) ? 'border-primary' : 'border-transparent'
                }`}
              >
                <Image src={img} alt="" width={80} height={80} className="object-cover w-full h-full" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold mb-2">{data.name}</h1>
            <p className="text-muted-foreground">{data.description}</p>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-primary">
              ¥{data.price.toFixed(2)}
            </span>
            {data.originalPrice && (
              <span className="text-lg text-muted-foreground line-through">
                ¥{data.originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          {/* Stock & Sales */}
          <div className="flex items-center gap-4 text-sm">
            <span className={data.stock > 0 ? 'text-green-600' : 'text-destructive'}>
              {data.stock > 0 ? `库存：${data.stock}` : '缺货'}
            </span>
            <span className="text-muted-foreground">已售：{data.sales}</span>
            {data.rating > 0 && (
              <span className="flex items-center gap-1">
                <span>⭐</span>
                {data.rating.toFixed(1)} ({data.reviewCount}条评价)
              </span>
            )}
          </div>

          {/* Quantity */}
          <div>
            <label className="text-sm font-medium mb-2 block">数量</label>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                -
              </Button>
              <span className="w-12 text-center">{quantity}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.min(data.stock, quantity + 1))}
              >
                +
              </Button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <Button
              size="lg"
              className="flex-1"
              onClick={handleAddToCart}
              disabled={data.stock <= 0}
            >
              <ShoppingCart className="h-5 w-5 mr-2" />
              加入购物车
            </Button>
            <Button
              size="lg"
              className="flex-1"
              onClick={handleBuyNow}
              disabled={data.stock <= 0}
            >
              立即购买
            </Button>
          </div>

          {/* Services */}
          <div className="border-t pt-6 space-y-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4" />
              满 99 元包邮
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              正品保障
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4" />
              7 天无理由退换
            </div>
          </div>

          {/* Features */}
          {data.features?.length > 0 && (
            <div className="border-t pt-6">
              <h3 className="font-semibold mb-3">产品特色</h3>
              <ul className="space-y-2">
                {data.features.map((feature: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="text-primary">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Specifications */}
          {data.specifications && Object.keys(data.specifications).length > 0 && (
            <div className="border-t pt-6">
              <h3 className="font-semibold mb-3">规格参数</h3>
              <div className="space-y-2 text-sm">
                {Object.entries(data.specifications).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-muted-foreground">{key}</span>
                    <span>{value as string}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      {data.detailedDescription && (
        <div className="border-t mt-12 pt-8">
          <h2 className="text-xl font-bold mb-4">商品详情</h2>
          <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: data.detailedDescription.replace(/\n/g, '<br/>') }} />
        </div>
      )}
    </div>
  )
}
