import apiClient from './client'
import type { Shop, DashboardShop, Product, Order, OrderSummary, DashboardProduct, OrderStatus, PaymentStatus, SignupPayload, SignupResponse, ShopCategory } from '../types'

export const storefrontApi = {
  getShop: (slug: string) =>
    apiClient.get<Shop>(`/public/${slug}`).then((r) => r.data),

  listProducts: (slug: string) =>
    apiClient.get<Product[]>(`/public/${slug}/products`).then((r) => r.data),

  placeOrder: (slug: string, formData: FormData) =>
    apiClient.post<Order>(`/public/${slug}/orders`, formData).then((r) => r.data),

  getDeliveryFee: (slug: string, zipCode: string) =>
    apiClient.get<{ fee: number }>(`/public/${slug}/delivery-fee`, { params: { zip_code: zipCode } }).then((r) => r.data),
}

export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post<{ access_token: string }>('/auth/login', { email, password }).then((r) => r.data),
}

export const signupApi = {
  signup: (data: SignupPayload) =>
    apiClient.post<SignupResponse>('/auth/signup', data).then((r) => r.data),
}

export const dashboardProductsApi = {
  list: () =>
    apiClient.get<DashboardProduct[]>('/dashboard/products').then((r) => r.data),

  create: (data: { name: string; description?: string; price: number; stock: number; category_id?: string }) =>
    apiClient.post<DashboardProduct>('/dashboard/products', data).then((r) => r.data),

  update: (id: string, data: { name?: string; description?: string; price?: number; category_id?: string }) =>
    apiClient.put<DashboardProduct>(`/dashboard/products/${id}`, data).then((r) => r.data),

  uploadImage: (id: string, file: File) => {
    const form = new FormData()
    form.append('image', file)
    return apiClient.post<DashboardProduct>(`/dashboard/products/${id}/image`, form).then((r) => r.data)
  },

  toggle: (id: string) =>
    apiClient.patch<DashboardProduct>(`/dashboard/products/${id}/toggle`).then((r) => r.data),

  adjustStock: (id: string, quantity: number) =>
    apiClient.patch<DashboardProduct>(`/dashboard/products/${id}/stock`, { quantity }).then((r) => r.data),
}

export const dashboardShopApi = {
  get: () =>
    apiClient.get<DashboardShop>('/dashboard/shop').then((r) => r.data),

  update: (data: Partial<Omit<DashboardShop, 'id' | 'name' | 'slug' | 'phone' | 'product_count'>>) =>
    apiClient.patch<DashboardShop>('/dashboard/shop', data).then((r) => r.data),
}

export const dashboardOrdersApi = {
  list: (filters?: { order_status?: OrderStatus; payment_status?: PaymentStatus; delivery_date?: string }) =>
    apiClient.get<OrderSummary[]>('/dashboard/orders', { params: filters }).then((r) => r.data),

  getDetail: (id: string) =>
    apiClient.get<Order>(`/dashboard/orders/${id}`).then((r) => r.data),

  updateStatus: (id: string, status: OrderStatus) =>
    apiClient.patch<Order>(`/dashboard/orders/${id}/status`, { status }).then((r) => r.data),

  updatePayment: (id: string, payment_status: PaymentStatus) =>
    apiClient.patch<Order>(`/dashboard/orders/${id}/payment`, { payment_status }).then((r) => r.data),
}

export const dashboardCategoriesApi = {
  list: () =>
    apiClient.get<ShopCategory[]>('/dashboard/categories').then((r) => r.data),

  create: (name: string) =>
    apiClient.post<ShopCategory>('/dashboard/categories', { name }).then((r) => r.data),

  delete: (id: string) =>
    apiClient.delete(`/dashboard/categories/${id}`),
}
