'use client'

import { useParams, useRouter } from 'next/navigation'
import useSWR from 'swr'
import { orderAPI } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import Link from 'next/link'
import { ArrowLeft, Truck, MapPin, CreditCard } from 'lucide-react'

const statusText: Record<string, string> = {
  pending: '待付款',
  paid: '已付款',
  processing: '处理中',
  shipped: '已发货',
  delivered: '已送达',
  completed: '已完成',
  cancelled: '已取消',
  refunding: '退款中',
  refunded: '已退款',
}

export default function OrderDetailPage() {
  const params = useParams()
  const router = useRouter()

  const { data, error, isLoading, mutate } = useSWR(
    params.id ? `/order/${params.id}` : null,
    async () => {
      const res = await orderAPI.getOrder(params.id as string)
      return res.data.data
    }
  )

  if (isLoading) {
    return (
      <div className="container py-8">
        <Skeleton className="h-8 w-32 mb-6" />
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="container py-8 text-center text-muted-foreground">
        订单不存在
      </div>
    )
  }

  const handleCancelOrder = async () => {
    if (!confirm('确定要取消这个订单吗？')) return
    try {
      await orderAPI.cancelOrder(data._id, '用户主动取消')
      mutate()
    } catch (error) {
      alert('取消失败')
    }
  }

  const handleConfirmDelivery = async () => {
    if (!confirm('确认已收到商品？')) return
    try {
      await orderAPI.confirmDelivery(data._id)
      mutate()
    } catch (error) {
      alert('确认失败')
    }
  }

  return (
    <div className="container py-8">
      {/* Back */}
      <Link href="/orders" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="h-4 w-4" />
        返回订单列表
      </Link>

      <h1 className="text-2xl font-bold mb-6">订单详情</h1>

      <div className="space-y-6">
        {/* Order Status */}
        <div className="border rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground">订单号</p>
              <p className="font-mono">{data.orderNo}</p>
            </div>
            <div className={`text-lg font-semibold ${
              data.status === 'completed' ? 'text-green-600' :
              data.status === 'cancelled' ? 'text-red-600' :
              'text-primary'
            }`}>
              {statusText[data.status] || data.status}
            </div>
          </div>

          {/* Timeline */}
          <div className="border-t pt-4 mt-4">
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-primary" />
                <span>{new Date(data.createdAt).toLocaleString('zh-CN')} - 订单创建</span>
              </div>
              {data.paymentTime && (
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  <span>{new Date(data.paymentTime).toLocaleString('zh-CN')} - 付款成功</span>
                </div>
              )}
              {data.shippedTime && (
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  <span>{new Date(data.shippedTime).toLocaleString('zh-CN')} - 已发货</span>
                </div>
              )}
              {data.deliveredTime && (
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  <span>{new Date(data.deliveredTime).toLocaleString('zh-CN')} - 已签收</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Shipping Address */}
        <div className="border rounded-lg p-6">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            收货地址
          </h2>
          <p className="text-muted-foreground">
            {data.shippingAddress.province} {data.shippingAddress.city} {data.shippingAddress.district} {data.shippingAddress.detail}
          </p>
          <p className="mt-2">
            <span className="font-medium">{data.shippingAddress.name}</span>
            <span className="text-muted-foreground ml-2">{data.shippingAddress.phone}</span>
          </p>
        </div>

        {/* Products */}
        <div className="border rounded-lg overflow-hidden">
          <div className="bg-muted px-4 py-3 font-semibold">商品信息</div>
          <div className="divide-y">
            {data.items.map((item: any, i: number) => (
              <div key={i} className="p-4 flex gap-4">
                <div className="h-20 w-20 flex-shrink-0 rounded bg-muted overflow-hidden">
                  {item.productImage && (
                    <img src={item.productImage} alt={item.productName} className="object-cover w-full h-full" />
                  )}
                </div>
                <div className="flex-1">
                  <Link
                    href={`/products/${item.product._id || item.product}`}
                    className="font-medium hover:underline"
                  >
                    {item.productName}
                  </Link>
                  <p className="text-sm text-muted-foreground mt-1">SKU: {item.sku}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm text-muted-foreground">单价：¥{item.price.toFixed(2)} x {item.quantity}</span>
                    <span className="font-bold text-primary">¥{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payment & Shipping */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="border rounded-lg p-6">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              支付信息
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">支付方式</span>
                <span>
                  {data.paymentMethod === 'alipay' && '支付宝'}
                  {data.paymentMethod === 'wechat' && '微信支付'}
                  {data.paymentMethod === 'card' && '银行卡'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">支付状态</span>
                <span className={data.paymentStatus === 'paid' ? 'text-green-600' : ''}>
                  {data.paymentStatus === 'paid' ? '已支付' : data.paymentStatus}
                </span>
              </div>
              {data.transactionId && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">交易号</span>
                  <span className="font-mono">{data.transactionId}</span>
                </div>
              )}
            </div>
          </div>

          <div className="border rounded-lg p-6">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <Truck className="h-5 w-5" />
              物流信息
            </h2>
            {data.trackingNo ? (
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">快递公司</span>
                  <span>{data.courierCompany}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">物流单号</span>
                  <span className="font-mono">{data.trackingNo}</span>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">尚未发货</p>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="border rounded-lg p-6">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">商品金额</span>
              <span>¥{data.totalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">运费</span>
              <span>{data.shippingAmount === 0 ? '免运费' : `¥${data.shippingAmount.toFixed(2)}`}</span>
            </div>
            {data.discountAmount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>优惠</span>
                <span>-¥{data.discountAmount.toFixed(2)}</span>
              </div>
            )}
          </div>
          <div className="border-t mt-4 pt-4 flex justify-between items-center">
            <span className="font-semibold">实付金额</span>
            <span className="text-2xl font-bold text-primary">¥{data.finalAmount.toFixed(2)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-4">
          {data.status === 'pending' && (
            <>
              <Button variant="outline" onClick={handleCancelOrder}>
                取消订单
              </Button>
              <Button>去支付</Button>
            </>
          )}
          {data.status === 'shipped' && (
            <Button onClick={handleConfirmDelivery}>确认收货</Button>
          )}
          {data.status === 'completed' && (
            <Link href={`/returns/new?orderId=${data._id}`}>
              <Button variant="outline">申请售后</Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
