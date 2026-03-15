import Link from 'next/link'
import { Package, Heart, Shield, Truck } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t bg-muted/40">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Package className="h-6 w-6" />
              <span className="text-lg font-bold">品牌电商</span>
            </div>
            <p className="text-sm text-muted-foreground">
              精选优质产品，为您提供最佳的购物体验
            </p>
          </div>

          {/* Features */}
          <div>
            <h3 className="font-semibold mb-4">服务保障</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center">
                <Shield className="h-4 w-4 mr-2" />
                正品保障
              </li>
              <li className="flex items-center">
                <Heart className="h-4 w-4 mr-2" />
                7 天无理由退换
              </li>
              <li className="flex items-center">
                <Truck className="h-4 w-4 mr-2" />
                极速配送
              </li>
            </ul>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-semibold mb-4">快速链接</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/products" className="hover:text-primary">
                  全部产品
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-primary">
                  订单查询
                </Link>
              </li>
              <li>
                <Link href="/returns" className="hover:text-primary">
                  售后服务
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold mb-4">联系我们</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>客服邮箱：support@example.com</li>
              <li>工作时间：9:00 - 18:00</li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2024 品牌电商。All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
