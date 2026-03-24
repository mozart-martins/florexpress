export type OrderStatus = 'NEW' | 'PREPARING' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED'
export type PaymentStatus = 'PENDING' | 'PAID'
export type OrderType = 'DELIVERY' | 'PICKUP'

export interface Shop {
  id: string
  name: string
  slug: string
  email: string
  phone: string | null
  pix_key: string | null
  city: string | null
  zip_code: string | null
  street: string | null
  number: string | null
  neighborhood: string | null
  state: string | null
}

export interface DashboardShop {
  id: string
  name: string
  slug: string
  phone: string | null
  pix_key: string | null
  city: string | null
  zip_code: string | null
  street: string | null
  number: string | null
  neighborhood: string | null
  state: string | null
  complement: string | null
  pickup_notes: string | null
  base_delivery_fee: number | null
  price_per_km: number | null
  max_delivery_distance_km: number | null
  product_count: number
}

export interface ShopCategory {
  id: string
  name: string
}

export interface Product {
  id: string
  name: string
  description: string | null
  price: number
  image_path: string | null
  stock: number
  category_id: string | null
  category_name: string | null
}

export interface DashboardProduct extends Product {
  shop_id: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface OrderItem {
  id: string
  product_id: string
  product_name: string
  product_price: number
  quantity: number
  subtotal: number
}

export interface Order {
  id: string
  shop_id: string
  order_number: number
  status: OrderStatus
  payment_status: PaymentStatus
  order_type: OrderType
  delivery_date: string
  delivery_time: string
  delivery_zip_code: string | null
  delivery_street: string | null
  delivery_number: string | null
  delivery_neighborhood: string | null
  delivery_city: string | null
  delivery_state: string | null
  delivery_complement: string | null
  delivery_notes: string | null
  sender_name: string
  sender_phone: string | null
  receiver_name: string | null
  receiver_phone: string | null
  card_message: string | null
  payment_proof_path: string | null
  delivery_fee: number | null
  total_amount: number
  items: OrderItem[]
  created_at: string
  updated_at: string
}

export interface OrderSummary {
  id: string
  order_number: number
  status: OrderStatus
  payment_status: PaymentStatus
  order_type: OrderType
  delivery_date: string
  delivery_time: string
  receiver_name: string | null
  total_amount: number
  created_at: string
}

export interface CheckoutFormData {
  order_type: 'delivery' | 'pickup'
  delivery_date: Date
  delivery_time: Date
  delivery_zip_code?: string
  delivery_street?: string
  delivery_number?: string
  delivery_neighborhood?: string
  delivery_city?: string
  delivery_state?: string
  delivery_complement?: string
  delivery_notes?: string
  sender_name: string
  sender_phone: string
  receiver_name?: string
  receiver_phone?: string
  card_message?: string
}

export interface SignupPayload {
  name: string
  phone: string
  email: string
  password: string
}

export interface SignupResponse {
  access_token: string
  token_type: string
  slug: string
}
