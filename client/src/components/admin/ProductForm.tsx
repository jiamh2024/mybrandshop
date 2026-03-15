'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { adminAPI } from '@/lib/api'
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

const productSchema = z.object({
  name: z.string().min(2, '产品名称至少 2 个字符'),
  description: z.string().min(10, '产品描述至少 10 个字'),
  detailedDescription: z.string().optional(),
  category: z.string().min(1, '请选择分类'),
  brand: z.string().min(1, '请输入品牌'),
  price: z.number().positive('价格必须大于 0'),
  originalPrice: z.number().positive().optional().or(z.literal(0)),
  stock: z.number().int().nonnegative('库存不能为负数'),
  sku: z.string().min(1, '请输入 SKU'),
  coverImage: z.string().url('请输入有效的图片 URL').optional().or(z.literal('')),
  images: z.string().optional(),
  video: z.string().url('请输入有效的视频 URL').optional().or(z.literal('')),
  features: z.string().optional(),
  specifications: z.string().optional(),
  status: z.enum(['active', 'inactive', 'out_of_stock']),
})

type ProductForm = z.infer<typeof productSchema>

interface ProductFormProps {
  product?: any
  onSuccess: () => void
}

export default function ProductForm({ product, onSuccess }: ProductFormProps) {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name || '',
      description: product?.description || '',
      detailedDescription: product?.detailedDescription || '',
      category: product?.category || '',
      brand: product?.brand || '',
      price: product?.price || 0,
      originalPrice: product?.originalPrice || 0,
      stock: product?.stock || 0,
      sku: product?.sku || '',
      coverImage: product?.coverImage || '',
      images: product?.images?.join('\n') || '',
      video: product?.video || '',
      features: product?.features?.join('\n') || '',
      specifications: product?.specifications ? JSON.stringify(product.specifications) : '',
      status: product?.status || 'active',
    },
  })

  const onSubmit = async (data: any) => {
    setIsSubmitting(true)
    try {
      const submitData = {
        ...data,
        price: Number(data.price),
        originalPrice: data.originalPrice ? Number(data.originalPrice) : undefined,
        stock: Number(data.stock),
        coverImage: data.coverImage || '',
        images: data.images ? data.images.split('\n').filter((url: string) => url.trim()).slice(0, 8) : [],
        video: data.video || '',
        features: data.features ? data.features.split('\n').filter((f: string) => f.trim()) : [],
        specifications: data.specifications ? JSON.parse(data.specifications) : {},
      }

      if (product) {
        await adminAPI.updateProduct(product._id, submitData)
        toast({ title: '产品更新成功' })
      } else {
        await adminAPI.createProduct(submitData)
        toast({ title: '产品创建成功' })
      }
      onSuccess()
    } catch (error: any) {
      toast({
        title: product ? '更新失败' : '创建失败',
        description: error.response?.data?.message || '请稍后重试',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>产品名称</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="sku"
            render={({ field }) => (
              <FormItem>
                <FormLabel>SKU</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>简短描述</FormLabel>
              <FormControl>
                <Textarea {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 封面图片 */}
        <FormField
          control={form.control}
          name="coverImage"
          render={({ field }) => (
            <FormItem>
              <FormLabel>封面图片 URL</FormLabel>
              <FormControl>
                <Input placeholder="https://example.com/cover.jpg" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 额外图片（最多 8 张） */}
        <FormField
          control={form.control}
          name="images"
          render={({ field }) => (
            <FormItem>
              <FormLabel>产品图片（最多 8 张，每行一个 URL）</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg&#10;..." 
                  rows={5}
                  {...field} 
                />
              </FormControl>
              <p className="text-xs text-muted-foreground">
                每行一个图片 URL，最多 8 张
              </p>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 视频 */}
        <FormField
          control={form.control}
          name="video"
          render={({ field }) => (
            <FormItem>
              <FormLabel>产品视频 URL</FormLabel>
              <FormControl>
                <Input placeholder="https://example.com/video.mp4" {...field} />
              </FormControl>
              <p className="text-xs text-muted-foreground">
                支持 MP4 格式
              </p>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>分类</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="电子产品">电子产品</SelectItem>
                    <SelectItem value="电脑办公">电脑办公</SelectItem>
                    <SelectItem value="智能穿戴">智能穿戴</SelectItem>
                    <SelectItem value="影音娱乐">影音娱乐</SelectItem>
                    <SelectItem value="摄影摄像">摄影摄像</SelectItem>
                    <SelectItem value="服饰箱包">服饰箱包</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="brand"
            render={({ field }) => (
              <FormItem>
                <FormLabel>品牌</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>售价</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="originalPrice"
            render={({ field }) => (
              <FormItem>
                <FormLabel>原价</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="stock"
            render={({ field }) => (
              <FormItem>
                <FormLabel>库存</FormLabel>
                <FormControl>
                  <Input type="number" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>状态</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="active">上架</SelectItem>
                  <SelectItem value="inactive">下架</SelectItem>
                  <SelectItem value="out_of_stock">缺货</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="features"
          render={({ field }) => (
            <FormItem>
              <FormLabel>产品特色（每行一个）</FormLabel>
              <FormControl>
                <Textarea {...field} rows={3} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex gap-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? '保存中...' : '保存'}
          </Button>
        </div>
      </form>
    </Form>
  )
}
