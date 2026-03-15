'use client'

import useSWR from 'swr'
import { productAPI } from '@/lib/api'
import { Smartphone, Laptop, Watch, Headphones, Camera, Shirt } from 'lucide-react'
import Link from 'next/link'

const categoryIcons: Record<string, React.ElementType> = {
  电子产品: Smartphone,
  电脑办公: Laptop,
  智能穿戴: Watch,
  影音娱乐: Headphones,
  摄影摄像: Camera,
  服饰箱包: Shirt,
}

export default function CategorySection() {
  const { data, error } = useSWR('/products/categories', async () => {
    const res = await productAPI.getCategories()
    return res.data.data
  })

  const categories = data || ['电子产品', '电脑办公', '智能穿戴', '影音娱乐', '摄影摄像', '服饰箱包']

  return (
    <section className="container py-12">
      <h2 className="text-2xl font-bold mb-8 text-center">产品分类</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {categories.map((category: string) => {
          const Icon = categoryIcons[category] || Smartphone
          return (
            <Link
              key={category}
              href={`/products?category=${encodeURIComponent(category)}`}
              className="group flex flex-col items-center p-6 rounded-lg border bg-card hover:bg-accent transition-colors"
            >
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                <Icon className="h-6 w-6 text-primary" />
              </div>
              <span className="text-sm font-medium text-center">{category}</span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
