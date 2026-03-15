import { Shield, Truck, Headphones, RotateCcw } from 'lucide-react'

const features = [
  {
    icon: Shield,
    title: '正品保障',
    description: '品牌授权，品质保证',
  },
  {
    icon: Truck,
    title: '极速配送',
    description: '当日下单，次日送达',
  },
  {
    icon: Headphones,
    title: '专属客服',
    description: '7x24 小时在线服务',
  },
  {
    icon: RotateCcw,
    title: '无忧退换',
    description: '7 天无理由退换货',
  },
]

export default function FeatureSection() {
  return (
    <section className="bg-muted/40 py-12">
      <div className="container">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {features.map((feature) => (
            <div key={feature.title} className="flex flex-col items-center text-center">
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <feature.icon className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-semibold mb-1">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
