'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/button'
import Image from 'next/image'
import { Trash2, Plus, Minus, ShoppingCart as CartIcon, ArrowRight } from 'lucide-react'

export default function CartPage() {
  const router = useRouter()
  const { items, updateQuantity, removeItem, getTotalAmount } = useCartStore()
  const { isAuthenticated } = useAuthStore()

  const handleCheckout = () => {
    if (!isAuthenticated) {
      router.push('/login?redirect=/checkout')
    } else {
      router.push('/checkout')
    }
  }

  if (items.length === 0) {
    return (
      <div className="container py-16">
        <div className="text-center">
          <div className="inline-flex items-center justify-center h-24 w-24 rounded-full bg-muted mb-6">
            <CartIcon className="h-12 w-12 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-bold mb-4">购物车是空的</h1>
          <p className="text-muted-foreground mb-8">
            快去挑选心仪的商品吧
          </p>
          <Link href="/products">
            <Button size="lg">
              去选购
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const shippingAmount = getTotalAmount() >= 99 ? 0 : 10
  const totalAmount = getTotalAmount() + shippingAmount

  return (
    <div className="container py-8">
      <h1 className="text-2xl font-bold mb-8">购物车</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex gap-4 p-4 border rounded-lg bg-card"
            >
              {/* Image */}
              <div className="h-24 w-24 flex-shrink-0 rounded-md overflow-hidden bg-muted">
                {item.productImage ? (
                  <Image
                    src={item.productImage}
                    alt={item.productName}
                    width={96}
                    height={96}
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    📦
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <Link
                  href={`/products/${item.productId}`}
                  className="font-medium hover:underline line-clamp-2"
                >
                  {item.productName}
                </Link>
                <p className="text-sm text-muted-foreground mt-1">
                  SKU: {item.sku}
                </p>
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1)
                      }
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center">{item.quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1)
                      }
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-primary">
                      ¥{(item.price * item.quantity).toFixed(2)}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => removeItem(item.productId)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="border rounded-lg p-6 space-y-4 bg-card sticky top-24">
            <h2 className="font-semibold text-lg">订单摘要</h2>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">商品金额</span>
                <span>¥{getTotalAmount().toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">运费</span>
                <span>{shippingAmount === 0 ? '免运费' : `¥${shippingAmount.toFixed(2)}`}</span>
              </div>
              {shippingAmount > 0 && (
                <p className="text-xs text-muted-foreground">
                  再买 ¥{(99 - getTotalAmount()).toFixed(2)} 包邮
                </p>
              )}
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-center">
                <span className="font-semibold">应付总额</span>
                <span className="text-xl font-bold text-primary">
                  ¥{totalAmount.toFixed(2)}
                </span>
              </div>
            </div>

            <Button className="w-full" size="lg" onClick={handleCheckout}>
              去结算
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              结算前请确认商品信息和数量
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
