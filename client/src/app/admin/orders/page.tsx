'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { adminAPI } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Truck, Eye } from 'lucide-react'

interface Order {
  _id: string
  orderNo: string
  user?: { name: string; email: string }
  finalAmount: number
  status: string
  items: any[]
  shippingAddress: any
  createdAt: string
}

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

export default function AdminOrders() {
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [shipDialogOpen, setShipDialogOpen] = useState(false)
  const [trackingNo, setTrackingNo] = useState('')
  const [courierCompany, setCourierCompany] = useState('')

  const { data, isLoading, mutate } = useSWR(
    [`/admin/orders`, page, status],
    async () => {
      const res = await adminAPI.getOrders({
        page,
        limit: 20,
        status: status !== 'all' ? status : undefined,
      })
      return res.data.data
    }
  )

  const handleShipOrder = async () => {
    if (!trackingNo || !courierCompany) {
      alert('请填写完整的物流信息')
      return
    }

    if (!selectedOrder) {
      alert('未选择订单')
      return
    }

    try {
      await adminAPI.shipOrder(selectedOrder._id, trackingNo, courierCompany)
      mutate()
      setShipDialogOpen(false)
      setTrackingNo('')
      setCourierCompany('')
      alert('订单已发货')
    } catch (error) {
      alert('发货失败')
    }
  }

  const openShipDialog = (order: any) => {
    setSelectedOrder(order)
    setShipDialogOpen(true)
  }

  const orders = data?.orders || []

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">订单管理</h2>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部</SelectItem>
            <SelectItem value="pending">待付款</SelectItem>
            <SelectItem value="paid">已付款</SelectItem>
            <SelectItem value="processing">处理中</SelectItem>
            <SelectItem value="shipped">已发货</SelectItem>
            <SelectItem value="completed">已完成</SelectItem>
            <SelectItem value="cancelled">已取消</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Orders Table */}
      {isLoading ? (
        <div className="border rounded-lg">
          <div className="divide-y">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="p-4 animate-pulse">
                <div className="h-4 bg-muted rounded w-1/4" />
              </div>
            ))}
          </div>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground border rounded-lg">
          暂无订单
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="text-left p-4 font-medium">订单号</th>
                <th className="text-left p-4 font-medium">用户</th>
                <th className="text-left p-4 font-medium">金额</th>
                <th className="text-left p-4 font-medium">状态</th>
                <th className="text-left p-4 font-medium">时间</th>
                <th className="text-left p-4 font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map((order: any) => (
                <tr key={order._id} className="hover:bg-muted/50">
                  <td className="p-4 font-mono text-sm">{order.orderNo}</td>
                  <td className="p-4">
                    <div>
                      <p className="text-sm font-medium">{order.user?.name}</p>
                      <p className="text-xs text-muted-foreground">{order.user?.email}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="font-medium text-primary">¥{order.finalAmount.toFixed(2)}</span>
                  </td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded ${
                      order.status === 'completed' ? 'bg-green-100 text-green-700' :
                      order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {statusText[order.status] || order.status}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString('zh-CN')}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {order.status === 'paid' || order.status === 'processing' ? (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openShipDialog(order)}
                        >
                          <Truck className="h-4 w-4" />
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {data?.pagination.pages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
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

      {/* Order Detail Dialog */}
      {selectedOrder && !shipDialogOpen && (
        <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>订单详情</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">订单号：</span>
                  <span className="font-mono">{selectedOrder.orderNo}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">状态：</span>
                  <span>{statusText[selectedOrder.status]}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">用户：</span>
                  <span>{selectedOrder.user?.name}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">金额：</span>
                  <span className="font-bold text-primary">¥{selectedOrder.finalAmount.toFixed(2)}</span>
                </div>
              </div>
              <div>
                <h4 className="font-medium mb-2">商品列表</h4>
                <div className="space-y-2">
                  {selectedOrder.items.map((item: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 text-sm">
                      <div className="h-10 w-10 rounded bg-muted overflow-hidden flex-shrink-0">
                        {item.productImage && (
                          <img src={item.productImage} alt={item.productName} className="object-cover w-full h-full" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{item.productName}</p>
                        <p className="text-xs text-muted-foreground">¥{item.price} x {item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="font-medium mb-2">收货地址</h4>
                <p className="text-sm text-muted-foreground">
                  {selectedOrder.shippingAddress.province} {selectedOrder.shippingAddress.city} {selectedOrder.shippingAddress.district} {selectedOrder.shippingAddress.detail}
                </p>
                <p className="text-sm">{selectedOrder.shippingAddress.name} {selectedOrder.shippingAddress.phone}</p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Ship Dialog */}
      <Dialog open={shipDialogOpen} onOpenChange={setShipDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>订单发货</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">快递公司</label>
              <Input
                value={courierCompany}
                onChange={(e) => setCourierCompany(e.target.value)}
                placeholder="如：顺丰速运"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">物流单号</label>
              <Input
                value={trackingNo}
                onChange={(e) => setTrackingNo(e.target.value)}
                placeholder="请输入物流单号"
              />
            </div>
            <Button className="w-full" onClick={handleShipOrder}>
              确认发货
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
