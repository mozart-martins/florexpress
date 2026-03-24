import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { dashboardOrdersApi } from '../../api'
import type { Order, OrderStatus, PaymentStatus } from '../../types'
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/StatusBadges'
import { formatCurrency, formatDate, formatTime } from '../../utils/format'
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '../../utils/labels'

const ORDER_STATUSES: OrderStatus[] = ['NEW', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']
const PAYMENT_STATUSES: PaymentStatus[] = ['PENDING', 'PAID']

export function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (orderId) loadOrder(orderId)
  }, [orderId])

  async function loadOrder(id: string) {
    try {
      const data = await dashboardOrdersApi.getDetail(id)
      setOrder(data)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (status: OrderStatus) => {
    if (!orderId) return
    const updated = await dashboardOrdersApi.updateStatus(orderId, status)
    setOrder(updated)
  }

  const handlePaymentChange = async (paymentStatus: PaymentStatus) => {
    if (!orderId) return
    const updated = await dashboardOrdersApi.updatePayment(orderId, paymentStatus)
    setOrder(updated)
  }

  if (loading) return <p>Carregando...</p>
  if (!order) return <p>Pedido não encontrado.</p>

  return (
    <div style={styles.page}>
      <button onClick={() => navigate('/dashboard/pedidos')} style={styles.backBtn}>← Voltar</button>

      <div style={styles.headerRow}>
        <h1 style={styles.title}>Pedido #{order.order_number}</h1>
        <div style={styles.badges}>
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.payment_status} />
        </div>
      </div>

      <div style={styles.grid}>
        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>Entrega</h2>
          <p><strong>Data:</strong> {formatDate(order.delivery_date)} às {formatTime(order.delivery_time)}</p>
          {order.order_type === 'DELIVERY' ? (
            <div>
              <strong>Endereço:</strong>
              <address style={styles.address}>
                {order.delivery_street}, {order.delivery_number}<br />
                {order.delivery_complement && <>{order.delivery_complement}<br /></>}
                {order.delivery_neighborhood}<br />
                {order.delivery_city} - {order.delivery_state}<br />
                CEP {order.delivery_zip_code}
              </address>
              {order.delivery_notes && <p><strong>Observações:</strong> {order.delivery_notes}</p>}
            </div>
          ) : (
            <p><strong>Tipo:</strong> Retirada na loja</p>
          )}

          {order.order_type === 'DELIVERY' ? (
            <div>
              <p><strong>Destinatário:</strong> {order.receiver_name}</p>
              <p><strong>Telefone do destinatário:</strong> {order.receiver_phone}</p>
              <p><strong>Remetente:</strong> {order.sender_name}</p>
              <p><strong>Telefone do remetente:</strong> {order.sender_phone}</p>
            </div>
          ) : (
            <div>
              <p><strong>Cliente:</strong> {order.sender_name}</p>
              <p><strong>Telefone:</strong> {order.sender_phone}</p>
            </div>
          )}

          
          {order.card_message && <p><strong>Mensagem:</strong> {order.card_message}</p>}
        </section>

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>Itens do pedido</h2>
          {order.items.map((item) => (
            <div key={item.id} style={styles.itemRow}>
              <span>{item.product_name} × {item.quantity}</span>
              <span>{formatCurrency(item.subtotal)}</span>
            </div>
          ))}
          {order.order_type === 'DELIVERY' && (
            <div style={styles.itemRow}>
            <span>Frete</span>
            <span>{order.delivery_fee != null ? formatCurrency(order.delivery_fee) : 'Pendente'}</span>
          </div>
          )}
          <div style={styles.totalRow}>
            <strong>Total</strong>
            <strong>{formatCurrency(order.total_amount)}</strong>
          </div>
        </section>

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>Atualizar status do pedido</h2>
          <div style={styles.statusButtons}>
            {ORDER_STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => handleStatusChange(s)}
                disabled={order.status === s}
                style={order.status === s ? styles.statusBtnActive : styles.statusBtn}
              >
                {ORDER_STATUS_LABELS[s]}
              </button>
            ))}
          </div>
        </section>

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>Atualizar pagamento</h2>
          <div style={styles.statusButtons}>
            {PAYMENT_STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => handlePaymentChange(s)}
                disabled={order.payment_status === s}
                style={order.payment_status === s ? styles.statusBtnActive : styles.statusBtn}
              >
                {PAYMENT_STATUS_LABELS[s]}
              </button>
            ))}
          </div>
          {order.payment_proof_path && (
            <div style={{ marginTop: '12px' }}>
              <strong style={{ fontSize: '0.875rem' }}>Comprovante:</strong>
              <br />
              <a href={`/uploads/${order.payment_proof_path}`} target="_blank" rel="noreferrer" style={styles.proofLink}>
                Ver comprovante
              </a>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

const styles = {
  page: { maxWidth: '900px' },
  backBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', fontSize: '0.875rem', padding: '0 0 16px', display: 'block' as const },
  headerRow: { display: 'flex' as const, alignItems: 'center' as const, gap: '16px', marginBottom: '24px', flexWrap: 'wrap' as const },
  title: { margin: 0 },
  badges: { display: 'flex' as const, gap: '8px' },
  grid: { display: 'grid' as const, gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '16px' },
  card: { background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '20px' },
  sectionTitle: { fontSize: '0.95rem', fontWeight: 600, margin: '0 0 12px', color: '#374151' },
  address: { fontStyle: 'normal' as const, lineHeight: '1.6', margin: '4px 0 8px', fontSize: '0.875rem' },
  itemRow: { display: 'flex' as const, justifyContent: 'space-between' as const, padding: '4px 0', fontSize: '0.875rem' },
  totalRow: { display: 'flex' as const, justifyContent: 'space-between' as const, padding: '8px 0 0', borderTop: '1px solid #e5e7eb', marginTop: '8px' },
  statusButtons: { display: 'flex' as const, flexWrap: 'wrap' as const, gap: '8px' },
  statusBtn: { padding: '6px 12px', border: '1px solid #d1d5db', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', background: '#fff' },
  statusBtnActive: { padding: '6px 12px', border: '2px solid #16a34a', borderRadius: '6px', cursor: 'default', fontSize: '0.8rem', background: '#f0fdf4', fontWeight: 700 },
  proofLink: { color: '#16a34a', fontSize: '0.875rem' },
}
