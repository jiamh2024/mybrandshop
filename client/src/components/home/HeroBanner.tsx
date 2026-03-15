import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-primary/10 via-primary/5 to-background">
      <div className="container py-24 md:py-32">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              品质生活
              <br />
              <span className="text-primary">从这里开始</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-md">
              精选全球优质品牌，为您提供高品质的购物体验。正品保障，售后无忧。
            </p>
            <div className="flex gap-4">
              <Link href="/products">
                <Button size="lg" className="gap-2">
                  立即选购
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/brands">
                <Button size="lg" variant="outline">
                  探索品牌
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative h-64 md:h-96 rounded-lg overflow-hidden bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
            <div className="text-center">
              <p className="text-6xl mb-4">🛍️</p>
              <p className="text-muted-foreground">精选好物推荐</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
