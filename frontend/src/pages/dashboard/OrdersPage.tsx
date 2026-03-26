import { useEffect, useState, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { dashboardOrdersApi, dashboardShopApi } from '../../api'
import type { OrderSummary, OrderStatus, PaymentStatus, DashboardShop } from '../../types'
import { OrderStatusBadge, PaymentStatusBadge, OrderTypeBadge } from '../../components/StatusBadges'
import { usePolling } from '../../hooks/usePolling'
import { formatCurrency, formatDate, formatTime } from '../../utils/format'
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS, ORDER_STATUS_COLORS } from '../../utils/labels'

const ORDER_STATUSES: OrderStatus[] = ['NEW', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']
const PAYMENT_STATUSES: PaymentStatus[] = ['PENDING', 'PAID']
const POLLING_INTERVAL_MS = 20_000

export function OrdersPage() {
  const navigate = useNavigate()
  const [shop, setShop] = useState<DashboardShop | null>(null)
  const [orders, setOrders] = useState<OrderSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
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

  async function handleStatusChange(orderId: string, newStatus: OrderStatus) {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    )
    await dashboardOrdersApi.updateStatus(orderId, newStatus)
  }

  async function handleCopyUrl() {
    if (!shop) return
    await navigator.clipboard.writeText(`florexpress.com.br/${shop.slug}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  useEffect(() => {
    dashboardShopApi.get().then(setShop)
  }, [])

  return (
    <div>
      {shop && <OnboardingChecklist shop={shop} />}
      {shop && (
        <div style={styles.shopUrlBox}>
          <div style={styles.shopUrlRow}>
            <span style={styles.shopUrlValue}>{`florexpress.com.br/${shop.slug}`}</span>
            <button type="button" title={copied ? 'Copiado!' : 'Copiar link'} style={styles.copyBtn} onClick={handleCopyUrl}>
              {copied
                ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
              }
            </button>
          </div>
        </div>
      )}
      <div style={styles.header}>
        <h1 style={styles.title}>Pedidos</h1>
        <span style={styles.refreshHint}>Atualiza automaticamente a cada 20 segundos</span>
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
              {orders.map((order, index) => (
                <tr key={order.id} style={index % 2 === 0 ? styles.row : styles.rowAlt}>
                  <td style={styles.td}>#{order.order_number}</td>
                  <td style={styles.td}>{order.receiver_name ?? 'Retirada na loja'}</td>
                  <td style={styles.td}>{formatDate(order.delivery_date)} {formatTime(order.delivery_time)}</td>
                  <td style={styles.td}><OrderTypeBadge type={order.order_type} /></td>
                  <td style={styles.td}>{formatCurrency(order.total_amount)}</td>
                  <td style={styles.td}>
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                      style={{
                        background: ORDER_STATUS_COLORS[order.status],
                        color: '#fff',
                        border: 'none',
                        borderRadius: '9999px',
                        padding: '0 10px',
                        height: '22px',
                        boxSizing: 'border-box' as const,
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        appearance: 'none' as const,
                        WebkitAppearance: 'none' as const,
                        MozAppearance: 'none' as const,
                        margin: 0,
                        outline: 'none',
                        display: 'inline-block',
                        verticalAlign: 'middle',
                      }}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>
                      ))}
                    </select>
                  </td>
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
  row: { cursor: 'default' as const, background: '#fff' },
  rowAlt: { cursor: 'default' as const, background: '#dcfce7' },
  detailBtn: { background: 'none', border: '1px solid #d1d5db', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer', fontSize: '0.8rem' },
  shopUrlBox: { background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '12px 16px', display: 'inline-flex' as const, flexDirection: 'column' as const, gap: '4px', marginBottom: '16px' },
  shopUrlLabel: { fontSize: '0.75rem', fontWeight: 600, color: '#15803d', textTransform: 'uppercase' as const, letterSpacing: '0.05em' },
  shopUrlRow: { display: 'flex' as const, alignItems: 'center' as const, gap: '8px' },
  shopUrlValue: { fontSize: '0.95rem', color: '#111827', flex: 1 },
  copyBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#16a34a', padding: '4px', display: 'flex' as const, alignItems: 'center' as const },
}

function OnboardingChecklist({ shop }: { shop: DashboardShop }) {
  const isFullyConfigured = !!shop.pix_key && !!shop.zip_code && shop.product_count > 0
  if (isFullyConfigured) return null

  return (
    <div style={checklistStyles.container}>
      <h2 style={checklistStyles.title}>Primeiros passos</h2>
      <ul style={checklistStyles.list}>
        <ChecklistItem done label="Loja criada" />
        <ChecklistItem
          done={!!shop.pix_key}
          label={shop.pix_key ? 'Recebimento configurado' : 'Falta configurar recebimento'}
          actionLabel="Configurar recebimento"
          actionHref="/dashboard/configuracoes#financeiro"
        />
        <ChecklistItem
          done={!!shop.zip_code}
          label={shop.zip_code ? 'Endereço configurado' : 'Falta configurar endereço'}
          actionLabel="Configurar endereço"
          actionHref="/dashboard/configuracoes#endereco"
        />
        <ChecklistItem
          done={shop.product_count > 0}
          label={shop.product_count > 0 ? 'Produtos cadastrados' : 'Cadastrar primeiro produto'}
          actionLabel="Cadastrar produto"
          actionHref="/dashboard/produtos"
        />
        <ChecklistItem
          done
          label="Ver sua loja"
          actionLabel="Ver loja"
          actionHref={`/${shop.slug}`}
          alwaysShowAction
        />
      </ul>
    </div>
  )
}

function ChecklistItem({
  done,
  label,
  actionLabel,
  actionHref,
  alwaysShowAction = false,
}: {
  done: boolean
  label: string
  actionLabel?: string
  actionHref?: string
  alwaysShowAction?: boolean
}) {
  const showAction = (!done || alwaysShowAction) && actionLabel && actionHref
  return (
    <li style={checklistStyles.item}>
      <span style={done ? checklistStyles.iconDone : checklistStyles.iconPending}>
        {done ? '✔' : '⚠'}
      </span>
      <span style={checklistStyles.itemLabel}>{label}</span>
      {showAction && (
        <Link to={actionHref!} style={checklistStyles.actionBtn}>
          {actionLabel}
        </Link>
      )}
    </li>
  )
}

const checklistStyles = {
  container: { background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '20px 24px', marginBottom: '24px' },
  title: { margin: '0 0 12px', fontSize: '0.95rem', fontWeight: 600, color: '#111827' },
  list: { listStyle: 'none', margin: 0, padding: 0, display: 'flex' as const, flexDirection: 'column' as const, gap: '10px' },
  item: { display: 'flex' as const, alignItems: 'center' as const, gap: '10px', fontSize: '0.875rem' },
  iconDone: { color: '#16a34a', fontWeight: 700, width: '16px', flexShrink: 0 as const },
  iconPending: { color: '#f59e0b', fontWeight: 700, width: '16px', flexShrink: 0 as const },
  itemLabel: { flex: 1, color: '#374151' },
  actionBtn: { backgroundColor: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', borderRadius: '6px', padding: '4px 12px', fontSize: '0.8rem', fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap' as const },
}
