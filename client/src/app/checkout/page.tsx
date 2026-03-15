'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { userAPI, orderAPI } from '@/lib/api'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Check, CreditCard, Truck } from 'lucide-react'

const addressSchema = z.object({
  name: z.string().min(2, '姓名至少 2 个字符'),
  phone: z.string().min(11, '请输入有效的手机号'),
  province: z.string().min(1, '请选择省份'),
  city: z.string().min(1, '请选择城市'),
  district: z.string().min(1, '请选择区县'),
  detail: z.string().min(5, '详细地址至少 5 个字符'),
})

type AddressForm = z.infer<typeof addressSchema>

export default function CheckoutPage() {
  const router = useRouter()
  const { toast } = useToast()
  const { user } = useAuthStore()
  const { items, getTotalAmount, clearCart } = useCartStore()
  const [selectedAddress, setSelectedAddress] = useState<string>('')
  const [paymentMethod, setPaymentMethod] = useState('alipay')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [addresses, setAddresses] = useState<any[]>([])

  // Load addresses on mount
  useEffect(() => {
    const loadAddresses = async () => {
      try {
        const res = await userAPI.getAddresses()
        setAddresses(res.data.data || [])
      } catch (error) {
        // Use user addresses from store if API fails
        if (user?.addresses) {
          setAddresses(user.addresses)
        }
      }
    }
    loadAddresses()
  }, [user?.addresses])

  const form = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      name: '',
      phone: '',
      province: '',
      city: '',
      district: '',
      detail: '',
    },
  })

  const shippingAmount = getTotalAmount() >= 99 ? 0 : 10
  const totalAmount = getTotalAmount() + shippingAmount

  const onSubmit = async (data: AddressForm) => {
    setIsSubmitting(true)
    try {
      // 如果没有选择地址，先添加新地址
      let addressId = selectedAddress
      if (!addressId && addresses.length === 0) {
        const res = await userAPI.addAddress({ ...data, isDefault: true })
        addressId = res.data.data[0].id
      }

      // 创建订单
      const orderRes = await orderAPI.createOrder({
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        shippingAddressId: addressId,
        paymentMethod,
      })

      // 清空购物车
      clearCart()

      toast({
        title: '订单创建成功',
        description: `订单号：${orderRes.data.data.orderNo}`,
      })

      // 跳转到订单详情页
      router.push(`/orders/${orderRes.data.data._id}`)
    } catch (error: any) {
      toast({
        title: '下单失败',
        description: error.response?.data?.message || '请稍后重试',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (items.length === 0) {
    router.push('/cart')
    return null
  }

  return (
    <div className="container py-8">
      <h1 className="text-2xl font-bold mb-8">结算</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Address Selection */}
          <div className="border rounded-lg p-6">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <Truck className="h-5 w-5" />
              收货地址
            </h2>

            {addresses.length > 0 ? (
              <RadioGroup value={selectedAddress} onValueChange={setSelectedAddress}>
                <div className="space-y-3">
                  {addresses.map((addr: any) => (
                    <div
                      key={addr.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                        selectedAddress === addr.id
                          ? 'border-primary bg-primary/5'
                          : 'hover:bg-muted'
                      }`}
                      onClick={() => setSelectedAddress(addr.id)}
                    >
                      <div className="flex items-start gap-3">
                        <RadioGroupItem value={addr.id} id={addr.id} />
                        <Label htmlFor={addr.id} className="flex-1 cursor-pointer">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{addr.name}</span>
                            <span className="text-muted-foreground">{addr.phone}</span>
                            {addr.isDefault && (
                              <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded">
                                默认
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {addr.province} {addr.city} {addr.district} {addr.detail}
                          </p>
                        </Label>
                      </div>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            ) : (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>姓名</FormLabel>
                          <FormControl>
                            <Input placeholder="收货人姓名" disabled={isSubmitting} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>手机</FormLabel>
                          <FormControl>
                            <Input placeholder="手机号码" disabled={isSubmitting} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="province"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>省份</FormLabel>
                          <FormControl>
                            <Input placeholder="省份" disabled={isSubmitting} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>城市</FormLabel>
                          <FormControl>
                            <Input placeholder="城市" disabled={isSubmitting} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="district"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>区县</FormLabel>
                          <FormControl>
                            <Input placeholder="区县" disabled={isSubmitting} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="detail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>详细地址</FormLabel>
                        <FormControl>
                          <Input placeholder="街道、楼号、门牌号" disabled={isSubmitting} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" disabled={isSubmitting}>
                    添加地址并继续
                  </Button>
                </form>
              </Form>
            )}
          </div>

          {/* Payment Method */}
          <div className="border rounded-lg p-6">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              支付方式
            </h2>
            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
              <div className="grid grid-cols-3 gap-4">
                <div
                  className={`border rounded-lg p-4 cursor-pointer transition-colors text-center ${
                    paymentMethod === 'alipay' ? 'border-primary bg-primary/5' : 'hover:bg-muted'
                  }`}
                  onClick={() => setPaymentMethod('alipay')}
                >
                  <div className="text-2xl mb-2">💳</div>
                  <div className="text-sm font-medium">支付宝</div>
                </div>
                <div
                  className={`border rounded-lg p-4 cursor-pointer transition-colors text-center ${
                    paymentMethod === 'wechat' ? 'border-primary bg-primary/5' : 'hover:bg-muted'
                  }`}
                  onClick={() => setPaymentMethod('wechat')}
                >
                  <div className="text-2xl mb-2">📱</div>
                  <div className="text-sm font-medium">微信支付</div>
                </div>
                <div
                  className={`border rounded-lg p-4 cursor-pointer transition-colors text-center ${
                    paymentMethod === 'card' ? 'border-primary bg-primary/5' : 'hover:bg-muted'
                  }`}
                  onClick={() => setPaymentMethod('card')}
                >
                  <div className="text-2xl mb-2">💰</div>
                  <div className="text-sm font-medium">银行卡</div>
                </div>
              </div>
            </RadioGroup>
          </div>
        </div>

        {/* Order Summary */}
        <div>
          <div className="border rounded-lg p-6 space-y-4 bg-card sticky top-24">
            <h2 className="font-semibold text-lg">订单摘要</h2>

            <div className="space-y-3 max-h-64 overflow-auto">
              {items.map((item) => (
                <div key={item.productId} className="flex gap-3">
                  <div className="relative h-16 w-16 flex-shrink-0 rounded bg-muted">
                    {item.productImage && (
                      <img src={item.productImage} alt={item.productName} className="object-cover w-full h-full rounded" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium line-clamp-2">{item.productName}</p>
                    <p className="text-xs text-muted-foreground">x {item.quantity}</p>
                    <p className="text-sm font-bold text-primary">
                      ¥{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">商品金额</span>
                <span>¥{getTotalAmount().toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">运费</span>
                <span>{shippingAmount === 0 ? '免运费' : `¥${shippingAmount.toFixed(2)}`}</span>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-center">
                <span className="font-semibold">应付总额</span>
                <span className="text-xl font-bold text-primary">
                  ¥{totalAmount.toFixed(2)}
                </span>
              </div>
            </div>

            {addresses.length > 0 && (
              <Button className="w-full" size="lg" onClick={() => form.handleSubmit(onSubmit)()} disabled={isSubmitting}>
                {isSubmitting ? '提交中...' : '提交订单'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
