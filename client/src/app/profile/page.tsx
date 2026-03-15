'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { userAPI } from '@/lib/api'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { User, MapPin, Settings, LogOut, Plus, Trash2, Star } from 'lucide-react'

const profileSchema = z.object({
  name: z.string().min(2, '姓名至少 2 个字符'),
  phone: z.string().optional(),
})

const addressSchema = z.object({
  name: z.string().min(2, '姓名至少 2 个字符'),
  phone: z.string().min(11, '请输入有效的手机号'),
  province: z.string().min(1, '请选择省份'),
  city: z.string().min(1, '请选择城市'),
  district: z.string().min(1, '请选择区县'),
  detail: z.string().min(5, '详细地址至少 5 个字符'),
})

type ProfileForm = z.infer<typeof profileSchema>
type AddressForm = z.infer<typeof addressSchema>

export default function ProfilePage() {
  const router = useRouter()
  const { toast } = useToast()
  const { user, updateUser, logout } = useAuthStore()
  const [isEditingAddress, setIsEditingAddress] = useState(false)

  const { data: addressesData, mutate: mutateAddresses } = useSWR(
    '/user/addresses',
    async () => {
      const res = await userAPI.getAddresses()
      return res.data.data
    }
  )

  const addresses = addressesData || user?.addresses || []

  // Profile Form
  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
    },
  })

  const onProfileSubmit = async (data: ProfileForm) => {
    try {
      await userAPI.updateProfile(data)
      updateUser(data)
      toast({ title: '更新成功' })
    } catch (error) {
      toast({ title: '更新失败', variant: 'destructive' })
    }
  }

  // Address Form
  const addressForm = useForm<AddressForm>({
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

  const onAddressSubmit = async (data: AddressForm) => {
    try {
      await userAPI.addAddress(data)
      mutateAddresses()
      setIsEditingAddress(false)
      addressForm.reset()
      toast({ title: '地址添加成功' })
    } catch (error) {
      toast({ title: '添加失败', variant: 'destructive' })
    }
  }

  const handleDeleteAddress = async (id: string) => {
    if (!confirm('确定要删除这个地址吗？')) return
    try {
      await userAPI.deleteAddress(id)
      mutateAddresses()
      toast({ title: '地址已删除' })
    } catch (error) {
      toast({ title: '删除失败', variant: 'destructive' })
    }
  }

  const handleSetDefaultAddress = async (id: string) => {
    try {
      await userAPI.setDefaultAddress(id)
      mutateAddresses()
      toast({ title: '已设置默认地址' })
    } catch (error) {
      toast({ title: '设置失败', variant: 'destructive' })
    }
  }

  const handleLogout = () => {
    if (!confirm('确定要退出登录吗？')) return
    logout()
    router.push('/')
    toast({ title: '已退出登录' })
  }

  return (
    <div className="container py-8">
      <h1 className="text-2xl font-bold mb-8">个人中心</h1>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList>
          <TabsTrigger value="profile" className="gap-2">
            <User className="h-4 w-4" />
            个人信息
          </TabsTrigger>
          <TabsTrigger value="address" className="gap-2">
            <MapPin className="h-4 w-4" />
            地址管理
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-2">
            <Settings className="h-4 w-4" />
            账户设置
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              <div className="border rounded-lg p-6 text-center">
                <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <User className="h-12 w-12 text-primary" />
                </div>
                <h2 className="font-semibold text-lg">{user?.name}</h2>
                <p className="text-muted-foreground text-sm">{user?.email}</p>
                <div className="mt-4 flex items-center justify-center gap-2 text-sm">
                  <Star className="h-4 w-4 text-yellow-500" />
                  <span>{user?.role === 'admin' ? '管理员' : '普通会员'}</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-2">
              <div className="border rounded-lg p-6">
                <h3 className="font-semibold mb-4">基本信息</h3>
                <Form {...profileForm}>
                  <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
                    <FormField
                      control={profileForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>姓名</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={profileForm.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>手机</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit">保存修改</Button>
                  </form>
                </Form>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="address">
          <div className="border rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">收货地址</h3>
              <Button size="sm" onClick={() => setIsEditingAddress(!isEditingAddress)}>
                <Plus className="h-4 w-4 mr-2" />
                添加地址
              </Button>
            </div>

            {isEditingAddress && (
              <Form {...addressForm}>
                <form onSubmit={addressForm.handleSubmit(onAddressSubmit)} className="space-y-4 mb-6 p-4 border rounded-lg bg-muted/50">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={addressForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>姓名</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={addressForm.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>手机</FormLabel>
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
                      control={addressForm.control}
                      name="province"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>省份</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={addressForm.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>城市</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={addressForm.control}
                      name="district"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>区县</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={addressForm.control}
                    name="detail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>详细地址</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex gap-2">
                    <Button type="submit" size="sm">保存</Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => setIsEditingAddress(false)}>
                      取消
                    </Button>
                  </div>
                </form>
              </Form>
            )}

            {addresses.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">暂无收货地址</p>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr: any) => (
                  <div
                    key={addr.id}
                    className={`border rounded-lg p-4 ${addr.isDefault ? 'border-primary bg-primary/5' : ''}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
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
                      </div>
                      <div className="flex items-center gap-2">
                        {!addr.isDefault && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSetDefaultAddress(addr.id)}
                          >
                            设为默认
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDeleteAddress(addr.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <div className="border rounded-lg p-6">
            <h3 className="font-semibold mb-4">账户设置</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">退出登录</p>
                  <p className="text-sm text-muted-foreground">退出当前账户</p>
                </div>
                <Button variant="destructive" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  退出登录
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
