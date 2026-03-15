'use client'

import { useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import { returnAPI } from '@/lib/api'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Package, Clock, CheckCircle, XCircle, Truck } from 'lucide-react'

const statusConfig: Record<string, { label: string; icon: any; color: string }> = {
  pending: { label: '待审核', icon: Clock, color: 'text-yellow-600' },
  approved: { label: '已同意', icon: CheckCircle, color: 'text-green-600' },
  rejected: { label: '已拒绝', icon: XCircle, color: 'text-red-600' },
  shipped: { label: '已寄回', icon: Truck, color: 'text-indigo-600' },
  received: { label: '已收货', icon: CheckCircle, color: 'text-blue-600' },
  refunded: { label: '已退款', icon: CheckCircle, color: 'text-green-600' },
  cancelled: { label: '已取消', icon: XCircle, color: 'text-gray-600' },
}

export default function ReturnsPage() {
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)

  const { data, error, isLoading, mutate } = useSWR(
    [`/returns`, status, page],
    async () => {
      const res = await returnAPI.getReturns({
        page,
        limit: 10,
        status: status !== 'all' ? status : undefined,
      })
      return res.data.data
    }
  )

  const handleCancelReturn = async (id: string) => {
    if (!confirm('确定要取消这个退货申请吗？')) return
    try {
      await returnAPI.cancelReturn(id)
      mutate()
    } catch (error) {
      alert('取消失败')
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

  const returns = data?.returns || []

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">我的售后</h1>
        <Link href="/returns/new">
          <Button>申请退货</Button>
        </Link>
      </div>

      {/* Status Filter */}
      <div className="mb-6">
        <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1) }}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="退货状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部</SelectItem>
            <SelectItem value="pending">待审核</SelectItem>
            <SelectItem value="approved">已同意</SelectItem>
            <SelectItem value="rejected">已拒绝</SelectItem>
            <SelectItem value="shipped">已寄回</SelectItem>
            <SelectItem value="refunded">已退款</SelectItem>
            <SelectItem value="cancelled">已取消</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Returns List */}
      {returns.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Package className="h-16 w-16 mx-auto mb-4 opacity-50" />
          <p>暂无退货申请</p>
        </div>
      ) : (
        <div className="space-y-4">
          {returns.map((ret: any) => {
            const statusInfo = statusConfig[ret.status] || { label: ret.status, icon: Package, color: 'text-gray-600' }
            const StatusIcon = statusInfo.icon

            return (
              <div key={ret._id} className="border rounded-lg overflow-hidden">
                {/* Header */}
                <div className="bg-muted px-4 py-3 flex items-center justify-between">
                  <div className="text-sm">
                    <span className="text-muted-foreground">退货单号：</span>
                    <span className="font-mono">{ret.returnNo}</span>
                  </div>
                  <div className={`flex items-center gap-2 ${statusInfo.color}`}>
                    <StatusIcon className="h-4 w-4" />
                    <span className="font-medium">{statusInfo.label}</span>
                  </div>
                </div>

                {/* Items */}
                <div className="p-4 space-y-3">
                  {ret.items.map((item: any, i: number) => (
                    <div key={i} className="flex items-center gap-4">
                      <div className="h-16 w-16 rounded bg-muted overflow-hidden flex-shrink-0">
                        {item.productImage && (
                          <img src={item.productImage} alt={item.productName} className="object-cover w-full h-full" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{item.productName}</p>
                        <p className="text-xs text-muted-foreground">
                          ¥{item.price} x {item.quantity}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="px-4 py-3 bg-muted/50 flex items-center justify-between">
                  <div className="text-sm">
                    <div>
                      <span className="text-muted-foreground">退款金额：</span>
                      <span className="font-bold text-primary">¥{ret.refundAmount.toFixed(2)}</span>
                    </div>
                    <div className="text-muted-foreground">
                      原因：{ret.reason}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      申请时间：{new Date(ret.createdAt).toLocaleString('zh-CN')}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {ret.status === 'pending' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCancelReturn(ret._id)}
                      >
                        取消申请
                      </Button>
                    )}
                    {ret.status === 'approved' && !ret.trackingNo && (
                      <Link href={`/returns/${ret._id}/ship`}>
                        <Button size="sm">填写物流</Button>
                      </Link>
                    )}
                    <Link href={`/returns/${ret._id}`}>
                      <Button variant="outline" size="sm">
                        查看详情
                      </Button>
                    </Link>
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
