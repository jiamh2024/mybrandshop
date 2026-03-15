import ProductList from '@/components/products/ProductList'
import CategorySection from '@/components/home/CategorySection'
import HeroBanner from '@/components/home/HeroBanner'
import FeatureSection from '@/components/home/FeatureSection'

export default function Home() {
  return (
    <div>
      <HeroBanner />
      <CategorySection />
      <FeatureSection />
      <section className="container py-12">
        <h2 className="text-3xl font-bold mb-8">热门产品</h2>
        <ProductList limit={8} />
      </section>
    </div>
  )
}
