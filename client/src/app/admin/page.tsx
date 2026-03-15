'use client'

import useSWR from 'swr'
import { adminAPI } from '@/lib/api'
import { Skeleton } from '@/components/ui/skeleton'
import { Package, ShoppingCart, Users, DollarSign, Clock, RotateCcw } from 'lucide-react'

export default function AdminDashboard() {
  const { data, isLoading } = useSWR('/admin/dashboard', async () => {
    const res = await adminAPI.getDashboard()
    return res.data.data
  })

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    )
  }

  const stats = [
    {
      title: '总产品数',
      value: data?.totalProducts || 0,
      icon: Package,
      color: 'text-blue-600',
    },
    {
      title: '总订单数',
      value: data?.totalOrders || 0,
      icon: ShoppingCart,
      color: 'text-green-600',
    },
    {
      title: '总用户数',
      value: data?.totalUsers || 0,
      icon: Users,
      color: 'text-purple-600',
    },
    {
      title: '总销售额',
      value: `¥${(data?.revenue || 0).toFixed(2)}`,
      icon: DollarSign,
      color: 'text-yellow-600',
    },
    {
      title: '待处理订单',
      value: data?.pendingOrders || 0,
      icon: Clock,
      color: 'text-orange-600',
    },
    {
      title: '待审核退货',
      value: data?.pendingReturns || 0,
      icon: RotateCcw,
      color: 'text-red-600',
    },
  ]

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">仪表盘</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.title} className="border rounded-lg p-6 bg-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                </div>
                <div className={`h-12 w-12 rounded-full bg-muted flex items-center justify-center ${stat.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="mt-8 border rounded-lg p-6">
        <h3 className="font-semibold mb-4">快捷操作</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <a href="/admin/products" className="border rounded-lg p-4 text-center hover:bg-muted transition-colors">
            <Package className="h-8 w-8 mx-auto mb-2 text-blue-600" />
            <p className="text-sm font-medium">添加产品</p>
          </a>
          <a href="/admin/orders" className="border rounded-lg p-4 text-center hover:bg-muted transition-colors">
            <ShoppingCart className="h-8 w-8 mx-auto mb-2 text-green-600" />
            <p className="text-sm font-medium">处理订单</p>
          </a>
          <a href="/admin/returns" className="border rounded-lg p-4 text-center hover:bg-muted transition-colors">
            <RotateCcw className="h-8 w-8 mx-auto mb-2 text-red-600" />
            <p className="text-sm font-medium">审核退货</p>
          </a>
          <a href="/admin/products?status=inactive" className="border rounded-lg p-4 text-center hover:bg-muted transition-colors">
            <Clock className="h-8 w-8 mx-auto mb-2 text-orange-600" />
            <p className="text-sm font-medium">下架产品</p>
          </a>
        </div>
      </div>
    </div>
  )
}
