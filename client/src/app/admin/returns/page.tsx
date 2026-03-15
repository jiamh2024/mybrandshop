'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { adminAPI } from '@/lib/api'
import { Button } from '@/components/ui/button'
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
import { Textarea } from '@/components/ui/textarea'
import { Check, X, Eye, Truck, DollarSign } from 'lucide-react'

interface ReturnItem {
  _id: string
  returnNo: string
  user?: { name: string; email: string }
  refundAmount: number
  reason: string
  description: string
  status: string
  items: any[]
  trackingNo?: string
  courierCompany?: string
  createdAt: string
}

const statusText: Record<string, string> = {
  pending: '待审核',
  approved: '已同意',
  rejected: '已拒绝',
  shipped: '已寄回',
  received: '已收货',
  refunded: '已退款',
  cancelled: '已取消',
}

export default function AdminReturns() {
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('all')
  const [selectedReturn, setSelectedReturn] = useState<ReturnItem | null>(null)
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false)
  const [reviewComment, setReviewComment] = useState('')

  const { data, isLoading, mutate } = useSWR(
    [`/admin/returns`, page, status],
    async () => {
      const res = await adminAPI.getReturns({
        page,
        limit: 20,
        status: status !== 'all' ? status : undefined,
      })
      return res.data.data
    }
  )

  const handleReview = async (approved: boolean) => {
    if (!selectedReturn) {
      alert('未选择退货申请')
      return
    }

    try {
      await adminAPI.reviewReturn(selectedReturn._id, approved, reviewComment)
      mutate()
      setReviewDialogOpen(false)
      setReviewComment('')
      setSelectedReturn(null)
      alert(approved ? '已通过审核' : '已拒绝申请')
    } catch (error) {
      alert('操作失败')
    }
  }

  const handleReceive = async () => {
    if (!selectedReturn) {
      alert('未选择退货申请')
      return
    }

    try {
      await adminAPI.confirmReturnReceive(selectedReturn._id)
      mutate()
      setSelectedReturn(null)
      alert('已确认收货')
    } catch (error) {
      alert('操作失败')
    }
  }

  const handleRefund = async () => {
    if (!selectedReturn) {
      alert('未选择退货申请')
      return
    }

    if (!confirm('确认要执行退款吗？')) return
    try {
      await adminAPI.processReturnRefund(selectedReturn._id)
      mutate()
      setSelectedReturn(null)
      alert('退款已完成')
    } catch (error) {
      alert('操作失败')
    }
  }

  const openReviewDialog = (ret: any) => {
    setSelectedReturn(ret)
    setReviewDialogOpen(true)
  }

  const returns = data?.returns || []

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">售后管理</h2>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部</SelectItem>
            <SelectItem value="pending">待审核</SelectItem>
            <SelectItem value="approved">已同意</SelectItem>
            <SelectItem value="rejected">已拒绝</SelectItem>
            <SelectItem value="shipped">已寄回</SelectItem>
            <SelectItem value="received">已收货</SelectItem>
            <SelectItem value="refunded">已退款</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Returns Table */}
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
      ) : returns.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground border rounded-lg">
          暂无退货申请
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="text-left p-4 font-medium">退货单号</th>
                <th className="text-left p-4 font-medium">用户</th>
                <th className="text-left p-4 font-medium">退款金额</th>
                <th className="text-left p-4 font-medium">原因</th>
                <th className="text-left p-4 font-medium">状态</th>
                <th className="text-left p-4 font-medium">时间</th>
                <th className="text-left p-4 font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {returns.map((ret: any) => (
                <tr key={ret._id} className="hover:bg-muted/50">
                  <td className="p-4 font-mono text-sm">{ret.returnNo}</td>
                  <td className="p-4">
                    <div>
                      <p className="text-sm font-medium">{ret.user?.name}</p>
                      <p className="text-xs text-muted-foreground">{ret.user?.email}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="font-medium text-primary">¥{ret.refundAmount.toFixed(2)}</span>
                  </td>
                  <td className="p-4 text-sm">{ret.reason}</td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded ${
                      ret.status === 'refunded' ? 'bg-green-100 text-green-700' :
                      ret.status === 'rejected' || ret.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {statusText[ret.status]}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-muted-foreground">
                    {new Date(ret.createdAt).toLocaleDateString('zh-CN')}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setSelectedReturn(ret)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {ret.status === 'pending' && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openReviewDialog(ret)}
                        >
                          <Check className="h-4 w-4 text-green-600" />
                        </Button>
                      )}
                      {ret.status === 'approved' && !ret.receivedTime && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={handleReceive}
                        >
                          <Truck className="h-4 w-4" />
                        </Button>
                      )}
                      {ret.status === 'received' && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={handleRefund}
                        >
                          <DollarSign className="h-4 w-4" />
                        </Button>
                      )}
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

      {/* Detail Dialog */}
      <Dialog open={!!selectedReturn && !reviewDialogOpen} onOpenChange={() => setSelectedReturn(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>退货详情</DialogTitle>
          </DialogHeader>
          {selectedReturn && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">退货单号：</span>
                  <span className="font-mono">{selectedReturn.returnNo}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">状态：</span>
                  <span>{statusText[selectedReturn.status]}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">用户：</span>
                  <span>{selectedReturn.user?.name}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">退款金额：</span>
                  <span className="font-bold text-primary">¥{selectedReturn.refundAmount.toFixed(2)}</span>
                </div>
              </div>
              <div>
                <h4 className="font-medium mb-2">退货商品</h4>
                <div className="space-y-2">
                  {selectedReturn.items.map((item: any, i: number) => (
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
                <h4 className="font-medium mb-2">退货原因</h4>
                <p className="text-sm">{selectedReturn.reason}</p>
                <p className="text-sm text-muted-foreground mt-2">{selectedReturn.description}</p>
              </div>
              {selectedReturn.trackingNo && (
                <div>
                  <h4 className="font-medium mb-2">物流信息</h4>
                  <p className="text-sm">{selectedReturn.courierCompany}: {selectedReturn.trackingNo}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>审核退货申请</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">审核意见</label>
              <Textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="请输入审核意见"
                rows={4}
              />
            </div>
            <div className="flex gap-2">
              <Button className="flex-1" onClick={() => handleReview(true)}>
                <Check className="h-4 w-4 mr-2" />
                通过
              </Button>
              <Button variant="destructive" className="flex-1" onClick={() => handleReview(false)}>
                <X className="h-4 w-4 mr-2" />
                拒绝
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
