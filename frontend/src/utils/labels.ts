import type { OrderStatus, PaymentStatus, OrderType } from '../types'

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: 'Novo',
  PREPARING: 'Preparando',
  OUT_FOR_DELIVERY: 'Saiu para entrega',
  DELIVERED: 'Entregue',
  CANCELLED: 'Cancelado',
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: 'Pendente',
  PAID: 'Pago',
}

export const ORDER_TYPE_LABELS: Record<OrderType, string> = {
  DELIVERY: 'Entrega',
  PICKUP: 'Retirada',
}

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  NEW: '#3b82f6',
  PREPARING: '#f59e0b',
  OUT_FOR_DELIVERY: '#8b5cf6',
  DELIVERED: '#10b981',
  CANCELLED: '#ef4444',
}

export const PAYMENT_STATUS_COLORS: Record<PaymentStatus, string> = {
  PENDING: '#f59e0b',
  PAID: '#10b981',
}

export const ORDER_TYPE_COLORS: Record<OrderType, string> = {
  DELIVERY: '#0d9488',
  PICKUP: '#6366f1',
}
