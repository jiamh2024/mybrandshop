import axios from 'axios'

const API_URL = process.env.API_URL || 'http://localhost:5000/api'

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器 - 添加 token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// API 调用封装
export const authAPI = {
  register: (data: { email: string; password: string; name: string; phone?: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  getProfile: () =>
    api.get('/auth/profile'),
  updateProfile: (data: { name?: string; phone?: string; avatar?: string }) =>
    api.put('/auth/profile', data),
}

export const productAPI = {
  getProducts: (params?: {
    page?: number
    limit?: number
    category?: string
    brand?: string
    minPrice?: number
    maxPrice?: number
    sort?: string
  }) => api.get('/products', { params }),
  getProduct: (id: string) =>
    api.get(`/products/${id}`),
  getCategories: () =>
    api.get('/products/categories'),
  getBrands: () =>
    api.get('/products/brands'),
  search: (q: string, params?: { page?: number; limit?: number }) =>
    api.get('/products/search', { params: { q, ...params } }),
}

export const orderAPI = {
  getOrders: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get('/orders', { params }),
  getOrder: (id: string) =>
    api.get(`/orders/${id}`),
  createOrder: (data: {
    items: { productId: string; quantity: number }[]
    shippingAddressId: string
    paymentMethod: string
    notes?: string
  }) => api.post('/orders', data),
  cancelOrder: (id: string, reason?: string) =>
    api.put(`/orders/${id}/cancel`, { reason }),
  confirmDelivery: (id: string) =>
    api.put(`/orders/${id}/confirm`),
}

export const returnAPI = {
  getReturns: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get('/returns', { params }),
  getReturn: (id: string) =>
    api.get(`/returns/${id}`),
  createReturn: (data: {
    orderId: string
    items: { productId: string; quantity: number }[]
    reason: string
    reasonType: string
    description: string
    images?: string[]
  }) => api.post('/returns', data),
  cancelReturn: (id: string) =>
    api.put(`/returns/${id}/cancel`),
  shipReturn: (id: string, trackingNo: string, courierCompany: string) =>
    api.put(`/returns/${id}/ship`, { trackingNo, courierCompany }),
}

export const userAPI = {
  updateProfile: (data: { name?: string; phone?: string; avatar?: string }) =>
    api.put('/auth/profile', data),
  getAddresses: () =>
    api.get('/user/addresses'),
  addAddress: (data: {
    name: string
    phone: string
    province: string
    city: string
    district: string
    detail: string
    isDefault?: boolean
  }) => api.post('/user/addresses', data),
  updateAddress: (id: string, data: {
    name?: string
    phone?: string
    province?: string
    city?: string
    district?: string
    detail?: string
    isDefault?: boolean
  }) => api.put(`/user/addresses/${id}`, data),
  deleteAddress: (id: string) =>
    api.delete(`/user/addresses/${id}`),
  setDefaultAddress: (id: string) =>
    api.put(`/user/addresses/${id}/default`),
}

export const adminAPI = {
  getDashboard: () =>
    api.get('/admin/dashboard'),
  getProducts: (params?: { page?: number; limit?: number; category?: string; brand?: string; status?: string }) =>
    api.get('/admin/products', { params }),
  createProduct: (data: any) =>
    api.post('/admin/products', data),
  updateProduct: (id: string, data: any) =>
    api.put(`/admin/products/${id}`, data),
  deleteProduct: (id: string) =>
    api.delete(`/admin/products/${id}`),
  getOrders: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get('/admin/orders', { params }),
  getOrder: (id: string) =>
    api.get(`/admin/orders/${id}`),
  shipOrder: (id: string, trackingNo: string, courierCompany: string) =>
    api.put(`/admin/orders/${id}/ship`, { trackingNo, courierCompany }),
  getReturns: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get('/admin/returns', { params }),
  reviewReturn: (id: string, approved: boolean, comment?: string) =>
    api.put(`/admin/returns/${id}/review`, { approved, comment }),
  confirmReturnReceive: (id: string) =>
    api.put(`/admin/returns/${id}/receive`),
  processReturnRefund: (id: string) =>
    api.put(`/admin/returns/${id}/refund`),
}
