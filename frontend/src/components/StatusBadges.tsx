import type { OrderStatus, PaymentStatus, OrderType } from '../types'
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS, PAYMENT_STATUS_LABELS, PAYMENT_STATUS_COLORS, ORDER_TYPE_LABELS, ORDER_TYPE_COLORS } from '../utils/labels'

interface Props {
  status: OrderStatus
}

export function OrderStatusBadge({ status }: Props) {
  return (
    <span
      style={{
        backgroundColor: ORDER_STATUS_COLORS[status],
        color: '#fff',
        padding: '0 10px',
        borderRadius: '9999px',
        fontSize: '0.75rem',
        fontWeight: 600,
        display: 'inline-flex',
        alignItems: 'center',
        height: '22px',
        boxSizing: 'border-box',
      }}
    >
      {ORDER_STATUS_LABELS[status]}
    </span>
  )
}

interface PaymentProps {
  status: PaymentStatus
}

export function PaymentStatusBadge({ status }: PaymentProps) {
  return (
    <span
      style={{
        backgroundColor: PAYMENT_STATUS_COLORS[status],
        color: '#fff',
        padding: '0 10px',
        borderRadius: '9999px',
        fontSize: '0.75rem',
        fontWeight: 600,
        display: 'inline-flex',
        alignItems: 'center',
        height: '22px',
        boxSizing: 'border-box',
      }}
    >
      {PAYMENT_STATUS_LABELS[status]}
    </span>
  )
}

interface OrderTypeProps {
  type: OrderType
}

export function OrderTypeBadge({ type }: OrderTypeProps) {
  return (
    <span
      style={{
        backgroundColor: ORDER_TYPE_COLORS[type],
        color: '#fff',
        padding: '0 10px',
        borderRadius: '9999px',
        fontSize: '0.75rem',
        fontWeight: 600,
        display: 'inline-flex',
        alignItems: 'center',
        height: '22px',
        boxSizing: 'border-box',
      }}
    >
      {ORDER_TYPE_LABELS[type]}
    </span>
  )
}
