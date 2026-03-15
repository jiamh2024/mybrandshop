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
  DialogTrigger,
} from '@/components/ui/dialog'
import { Plus, Edit, Trash2, Eye } from 'lucide-react'
import ProductForm from '@/components/admin/ProductForm'

export default function AdminProducts() {
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('all')
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  const { data, isLoading, mutate } = useSWR(
    [`/admin/products`, page, status, category],
    async () => {
      const res = await adminAPI.getProducts({
        page,
        limit: 20,
        status: status !== 'all' ? status : undefined,
        category: category !== 'all' ? category : undefined,
      })
      return res.data.data
    }
  )

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个产品吗？')) return
    try {
      await adminAPI.deleteProduct(id)
      mutate()
    } catch (error) {
      alert('删除失败')
    }
  }

  const handleEdit = (product: any) => {
    setEditingProduct(product)
    setDialogOpen(true)
  }

  const handleCreate = () => {
    setEditingProduct(null)
    setDialogOpen(true)
  }

  const products = data?.products || []

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">产品管理</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleCreate}>
              <Plus className="h-4 w-4 mr-2" />
              添加产品
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingProduct ? '编辑产品' : '添加产品'}</DialogTitle>
            </DialogHeader>
            <ProductForm
              product={editingProduct}
              onSuccess={() => {
                mutate()
                setDialogOpen(false)
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <Input
          placeholder="搜索产品..."
          className="max-w-xs"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部</SelectItem>
            <SelectItem value="active">上架</SelectItem>
            <SelectItem value="inactive">下架</SelectItem>
            <SelectItem value="out_of_stock">缺货</SelectItem>
          </SelectContent>
        </Select>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="分类" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部</SelectItem>
            <SelectItem value="电子产品">电子产品</SelectItem>
            <SelectItem value="电脑办公">电脑办公</SelectItem>
            <SelectItem value="智能穿戴">智能穿戴</SelectItem>
            <SelectItem value="影音娱乐">影音娱乐</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Products Table */}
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
      ) : products.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground border rounded-lg">
          暂无产品
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="text-left p-4 font-medium">产品</th>
                <th className="text-left p-4 font-medium">分类</th>
                <th className="text-left p-4 font-medium">价格</th>
                <th className="text-left p-4 font-medium">库存</th>
                <th className="text-left p-4 font-medium">状态</th>
                <th className="text-left p-4 font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {products.map((product: any) => (
                <tr key={product._id} className="hover:bg-muted/50">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded bg-muted overflow-hidden flex-shrink-0">
                        {product.coverImage && (
                          <img src={product.coverImage} alt={product.name} className="object-cover w-full h-full" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-sm">{product.category}</td>
                  <td className="p-4">
                    <span className="font-medium text-primary">¥{product.price.toFixed(2)}</span>
                    {product.originalPrice && (
                      <span className="text-xs text-muted-foreground line-through ml-2">
                        ¥{product.originalPrice.toFixed(2)}
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    <span className={product.stock <= 0 ? 'text-red-600' : ''}>
                      {product.stock <= 0 ? '缺货' : product.stock}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded ${
                      product.status === 'active' ? 'bg-green-100 text-green-700' :
                      product.status === 'out_of_stock' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {product.status === 'active' ? '上架' :
                       product.status === 'out_of_stock' ? '缺货' : '下架'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(product)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(product._id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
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
    </div>
  )
}
