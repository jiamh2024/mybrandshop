'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { returnAPI, orderAPI } from '@/lib/api'
import { useToast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

const returnSchema = z.object({
  orderId: z.string(),
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().min(1),
  })).min(1, '至少选择一件商品'),
  reasonType: z.enum(['quality', 'size', 'color', 'description', 'other']),
  reason: z.string().min(5, '请详细描述退货原因'),
  description: z.string().min(10, '请详细描述问题，至少 10 个字'),
})

type ReturnForm = z.infer<typeof returnSchema>

const reasonTypeMap: Record<string, string> = {
  quality: '质量问题',
  size: '尺寸不符',
  color: '颜色不符',
  description: '与描述不符',
  other: '其他原因',
}

export default function NewReturnPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [order, setOrder] = useState<any>(null)

  const orderId = searchParams.get('orderId')

  const form = useForm<ReturnForm>({
    resolver: zodResolver(returnSchema),
    defaultValues: {
      orderId: orderId || '',
      items: [],
      reasonType: 'other',
      reason: '',
      description: '',
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  })

  // Load order when orderId changes
  useState(() => {
    if (orderId) {
      orderAPI.getOrder(orderId)
        .then(res => setOrder(res.data.data))
        .catch(() => setOrder(null))
    }
  })

  const handleAddItem = (item: any) => {
    const existing = fields.find(f => f.productId === item.product._id || f.productId === item.product)
    if (!existing) {
      append({
        productId: item.product._id || item.product,
        quantity: 1,
      })
    }
  }

  const onSubmit = async (data: ReturnForm) => {
    setIsLoading(true)
    try {
      await returnAPI.createReturn(data)
      toast({
        title: '退货申请已提交',
        description: '我们将在 1-3 个工作日内审核',
      })
      router.push('/returns')
    } catch (error: any) {
      toast({
        title: '提交失败',
        description: error.response?.data?.message || '请稍后重试',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container py-8">
      <Link href="/orders" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="h-4 w-4" />
        返回订单列表
      </Link>

      <h1 className="text-2xl font-bold mb-6">申请退货</h1>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Order Selection */}
              <div className="border rounded-lg p-6">
                <h3 className="font-semibold mb-4">选择订单</h3>
                {orderId && order ? (
                  <div className="border rounded-lg p-4 bg-muted/50">
                    <p className="text-sm text-muted-foreground">订单号：{order.orderNo}</p>
                    <div className="mt-2 space-y-2">
                      {order.items.map((item: any, i: number) => (
                        <div key={i} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-12 rounded bg-muted overflow-hidden">
                              {item.productImage && (
                                <img src={item.productImage} alt={item.productName} className="object-cover w-full h-full" />
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-medium">{item.productName}</p>
                              <p className="text-xs text-muted-foreground">¥{item.price} x {item.quantity}</p>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleAddItem(item)}
                            disabled={fields.some(f => f.productId === item.product._id || f.productId === item.product)}
                          >
                            {fields.some(f => f.productId === item.product._id || f.productId === item.product) ? '已选择' : '选择'}
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>请从订单列表进入申请退货</p>
                    <Link href="/orders">
                      <Button className="mt-4">查看订单</Button>
                    </Link>
                  </div>
                )}
                {form.formState.errors.items && (
                  <p className="text-sm text-destructive mt-2">{form.formState.errors.items.message}</p>
                )}
              </div>

              {/* Selected Items */}
              {fields.length > 0 && (
                <div className="border rounded-lg p-6">
                  <h3 className="font-semibold mb-4">退货商品</h3>
                  <div className="space-y-3">
                    {fields.map((field, index) => (
                      <div key={field.id} className="flex items-center gap-4">
                        <div className="flex-1">
                          <p className="text-sm font-medium">商品 {index + 1}</p>
                        </div>
                        <Input
                          type="number"
                          min="1"
                          className="w-24"
                          {...form.register(`items.${index}.quantity`, { valueAsNumber: true })}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => remove(index)}
                        >
                          删除
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reason */}
              <div className="border rounded-lg p-6">
                <h3 className="font-semibold mb-4">退货原因</h3>
                <FormField
                  control={form.control}
                  name="reasonType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>原因类型</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="quality">质量问题</SelectItem>
                          <SelectItem value="size">尺寸不符</SelectItem>
                          <SelectItem value="color">颜色不符</SelectItem>
                          <SelectItem value="description">与描述不符</SelectItem>
                          <SelectItem value="other">其他原因</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="reason"
                  render={({ field }) => (
                    <FormItem className="mt-4">
                      <FormLabel>原因说明</FormLabel>
                      <FormControl>
                        <Input placeholder="请简要说明退货原因" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className="mt-4">
                      <FormLabel>问题描述</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="请详细描述您遇到的问题"
                          className="min-h-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex gap-4">
                <Button type="submit" disabled={isLoading || fields.length === 0}>
                  {isLoading ? '提交中...' : '提交退货申请'}
                </Button>
                <Link href="/returns">
                  <Button type="button" variant="outline">
                    取消
                  </Button>
                </Link>
              </div>
            </form>
          </Form>
        </div>

        {/* Help Info */}
        <div>
          <div className="border rounded-lg p-6 space-y-4">
            <h3 className="font-semibold">退货政策</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• 7 天无理由退换货</li>
              <li>• 商品需保持完好，吊牌未拆</li>
              <li>• 退回商品需包含原包装和配件</li>
              <li>• 定制商品不支持退货</li>
            </ul>
            <div className="border-t pt-4">
              <h4 className="font-medium text-sm mb-2">退货流程</h4>
              <ol className="space-y-2 text-sm text-muted-foreground">
                <li>1. 提交退货申请</li>
                <li>2. 等待审核（1-3 个工作日）</li>
                <li>3. 审核通过后寄回商品</li>
                <li>4. 仓库收货后退款</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
