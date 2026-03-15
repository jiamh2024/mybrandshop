'use client'

import { useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import { orderAPI } from '@/lib/api'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Package, Truck, CheckCircle, XCircle, Clock } from 'lucide-react'

const statusConfig: Record<string, { label: string; icon: any; color: string }> = {
  pending: { label: '待付款', icon: Clock, color: 'text-yellow-600' },
  paid: { label: '已付款', icon: CheckCircle, color: 'text-blue-600' },
  processing: { label: '处理中', icon: Package, color: 'text-purple-600' },
  shipped: { label: '已发货', icon: Truck, color: 'text-indigo-600' },
  delivered: { label: '已送达', icon: CheckCircle, color: 'text-green-600' },
  completed: { label: '已完成', icon: CheckCircle, color: 'text-green-600' },
  cancelled: { label: '已取消', icon: XCircle, color: 'text-red-600' },
  refunding: { label: '退款中', icon: Clock, color: 'text-orange-600' },
  refunded: { label: '已退款', icon: CheckCircle, color: 'text-gray-600' },
}

export default function OrdersPage() {
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)

  const { data, error, isLoading, mutate } = useSWR(
    [`/orders`, status, page],
    async () => {
      const res = await orderAPI.getOrders({
        page,
        limit: 10,
        status: status !== 'all' ? status : undefined,
      })
      return res.data.data
    }
  )

  const handleCancelOrder = async (id: string) => {
    if (!confirm('确定要取消这个订单吗？')) return

    try {
      await orderAPI.cancelOrder(id, '用户主动取消')
      mutate()
    } catch (error) {
      alert('取消失败，请重试')
    }
  }

  const handleConfirmDelivery = async (id: string) => {
    if (!confirm('确认已收到商品？')) return

    try {
      await orderAPI.confirmDelivery(id)
      mutate()
    } catch (error) {
      alert('确认失败，请重试')
    }
  }

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="border rounded-lg p-6 animate-pulse">
              <div className="h-4 bg-muted rounded w-1/4 mb-4" />
              <div className="space-y-2">
                <div className="h-3 bg-muted rounded" />
                <div className="h-3 bg-muted rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const orders = data?.orders || []

  return (
    <div className="container py-8">
      <h1 className="text-2xl font-bold mb-8">我的订单</h1>

      {/* Status Filter */}
      <div className="mb-6">
        <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1) }}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="订单状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部订单</SelectItem>
            <SelectItem value="pending">待付款</SelectItem>
            <SelectItem value="paid">已付款</SelectItem>
            <SelectItem value="processing">处理中</SelectItem>
            <SelectItem value="shipped">已发货</SelectItem>
            <SelectItem value="completed">已完成</SelectItem>
            <SelectItem value="cancelled">已取消</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Orders List */}
      {orders.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Package className="h-16 w-16 mx-auto mb-4 opacity-50" />
          <p>暂无订单</p>
          <Link href="/products">
            <Button className="mt-4">去选购</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => {
            const statusInfo = statusConfig[order.status] || { label: order.status, icon: Package, color: 'text-gray-600' }
            const StatusIcon = statusInfo.icon

            return (
              <div key={order._id} className="border rounded-lg overflow-hidden">
                {/* Order Header */}
                <div className="bg-muted px-4 py-3 flex items-center justify-between">
                  <div className="text-sm">
                    <span className="text-muted-foreground">订单号：</span>
                    <span className="font-mono">{order.orderNo}</span>
                  </div>
                  <div className={`flex items-center gap-2 ${statusInfo.color}`}>
                    <StatusIcon className="h-4 w-4" />
                    <span className="font-medium">{statusInfo.label}</span>
                  </div>
                </div>

                {/* Order Items */}
                <div className="divide-y">
                  {order.items.map((item: any, i: number) => (
                    <div key={i} className="p-4 flex gap-4">
                      <div className="h-20 w-20 flex-shrink-0 rounded bg-muted overflow-hidden">
                        {item.productImage && (
                          <img src={item.productImage} alt={item.productName} className="object-cover w-full h-full" />
                        )}
                      </div>
                      <div className="flex-1">
                        <Link
                          href={`/products/${item.product._id || item.product}`}
                          className="font-medium hover:underline line-clamp-2"
                        >
                          {item.productName}
                        </Link>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-sm text-muted-foreground">x {item.quantity}</span>
                          <span className="font-bold text-primary">
                            ¥{(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Footer */}
                <div className="px-4 py-3 bg-muted/50 flex items-center justify-between">
                  <div className="text-sm">
                    <span className="text-muted-foreground">下单时间：</span>
                    {new Date(order.createdAt).toLocaleString('zh-CN')}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground">实付款</div>
                      <div className="text-lg font-bold text-primary">
                        ¥{order.finalAmount.toFixed(2)}
                      </div>
                    </div>
                    {order.status === 'pending' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCancelOrder(order._id)}
                      >
                        取消订单
                      </Button>
                    )}
                    {order.status === 'shipped' && (
                      <Button
                        size="sm"
                        onClick={() => handleConfirmDelivery(order._id)}
                      >
                        确认收货
                      </Button>
                    )}
                    {order.status === 'completed' && (
                      <Link href={`/returns/new?orderId=${order._id}`}>
                        <Button variant="outline" size="sm">
                          申请售后
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {data?.pagination.pages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          <Button
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            上一页
          </Button>
          <span className="flex items-center px-4 text-sm">
            第 {page} 页 / 共 {data.pagination.pages} 页
          </span>
          <Button
            variant="outline"
            disabled={page >= data.pagination.pages}
            onClick={() => setPage(page + 1)}
          >
            下一页
          </Button>
        </div>
      )}
    </div>
  )
}
