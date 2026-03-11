import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { dashboardOrdersApi } from '../../api'
import type { OrderSummary, OrderStatus, PaymentStatus } from '../../types'
import { OrderStatusBadge, PaymentStatusBadge, OrderTypeBadge } from '../../components/StatusBadges'
import { usePolling } from '../../hooks/usePolling'
import { formatCurrency, formatDate, formatTime } from '../../utils/format'
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '../../utils/labels'

const ORDER_STATUSES: OrderStatus[] = ['NEW', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']
const PAYMENT_STATUSES: PaymentStatus[] = ['PENDING', 'PAID']
const POLLING_INTERVAL_MS = 60_000

export function OrdersPage() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState<OrderSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('')
  const [paymentFilter, setPaymentFilter] = useState<PaymentStatus | ''>('')
  const [dateFilter, setDateFilter] = useState('')

  const fetchOrders = useCallback(async () => {
    const filters = {
      order_status: statusFilter || undefined,
      payment_status: paymentFilter || undefined,
      delivery_date: dateFilter || undefined,
    }
    const data = await dashboardOrdersApi.list(filters)
    setOrders(data)
    setLoading(false)
  }, [statusFilter, paymentFilter, dateFilter])

  useEffect(() => { fetchOrders() }, [fetchOrders])
  usePolling(fetchOrders, POLLING_INTERVAL_MS)

  return (
    <div>
      <div style={styles.header}>
        <h1 style={styles.title}>Pedidos</h1>
        <span style={styles.refreshHint}>Atualiza automaticamente a cada minuto</span>
      </div>

      <div style={styles.filters}>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as OrderStatus | '')} style={styles.select}>
          <option value="">Todos os status</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>)}
        </select>
        <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value as PaymentStatus | '')} style={styles.select}>
          <option value="">Todos os pagamentos</option>
          {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{PAYMENT_STATUS_LABELS[s]}</option>)}
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          style={styles.select}
        />
        {(statusFilter || paymentFilter || dateFilter) && (
          <button onClick={() => { setStatusFilter(''); setPaymentFilter(''); setDateFilter('') }} style={styles.clearBtn}>
            Limpar filtros
          </button>
        )}
      </div>

      {loading ? (
        <p>Carregando pedidos...</p>
      ) : orders.length === 0 ? (
        <p style={styles.empty}>Nenhum pedido encontrado.</p>
      ) : (
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Pedido</th>
                <th style={styles.th}>Destinatário</th>
                <th style={styles.th}>Entrega / Retirada</th>
                <th style={styles.th}>Tipo</th>
                <th style={styles.th}>Total</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Pagamento</th>
                <th style={styles.th}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} style={styles.row}>
                  <td style={styles.td}>#{order.order_number}</td>
                  <td style={styles.td}>{order.receiver_name ?? 'Retirada na loja'}</td>
                  <td style={styles.td}>{formatDate(order.delivery_date)} {formatTime(order.delivery_time)}</td>
                  <td style={styles.td}><OrderTypeBadge type={order.order_type} /></td>
                  <td style={styles.td}>{formatCurrency(order.total_amount)}</td>
                  <td style={styles.td}><OrderStatusBadge status={order.status} /></td>
                  <td style={styles.td}><PaymentStatusBadge status={order.payment_status} /></td>
                  <td style={styles.td}>
                    <button onClick={() => navigate(`/dashboard/pedidos/${order.id}`)} style={styles.detailBtn}>
                      Ver detalhes
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

const styles = {
  header: { display: 'flex' as const, alignItems: 'baseline' as const, gap: '12px', marginBottom: '16px' },
  title: { margin: 0 },
  refreshHint: { fontSize: '0.75rem', color: '#9ca3af' },
  filters: { display: 'flex' as const, gap: '10px', marginBottom: '20px', flexWrap: 'wrap' as const },
  select: { padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.875rem' },
  clearBtn: { background: 'none', border: '1px solid #d1d5db', borderRadius: '6px', padding: '8px 12px', cursor: 'pointer', fontSize: '0.875rem', color: '#6b7280' },
  empty: { color: '#6b7280', textAlign: 'center' as const, marginTop: '40px' },
  tableWrapper: { overflowX: 'auto' as const },
  table: { width: '100%', borderCollapse: 'collapse' as const, background: '#fff', borderRadius: '8px', overflow: 'hidden' as const },
  th: { padding: '12px 14px', textAlign: 'left' as const, fontSize: '0.8rem', fontWeight: 600, color: '#6b7280', borderBottom: '1px solid #e5e7eb', background: '#f9fafb' },
  td: { padding: '12px 14px', borderBottom: '1px solid #f3f4f6', fontSize: '0.875rem' },
  row: { cursor: 'default' },
  detailBtn: { background: 'none', border: '1px solid #d1d5db', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer', fontSize: '0.8rem' },
}
