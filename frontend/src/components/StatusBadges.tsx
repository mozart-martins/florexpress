import type { OrderStatus, PaymentStatus } from '../types'
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS, PAYMENT_STATUS_LABELS, PAYMENT_STATUS_COLORS } from '../utils/labels'

interface Props {
  status: OrderStatus
}

export function OrderStatusBadge({ status }: Props) {
  return (
    <span
      style={{
        backgroundColor: ORDER_STATUS_COLORS[status],
        color: '#fff',
        padding: '2px 10px',
        borderRadius: '9999px',
        fontSize: '0.75rem',
        fontWeight: 600,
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
        padding: '2px 10px',
        borderRadius: '9999px',
        fontSize: '0.75rem',
        fontWeight: 600,
      }}
    >
      {PAYMENT_STATUS_LABELS[status]}
    </span>
  )
}
