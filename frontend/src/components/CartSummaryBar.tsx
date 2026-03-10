import { useNavigate, useParams } from 'react-router-dom'
import { useCart } from '../contexts/CartContext'
import { formatCurrency } from '../utils/format'

export function CartSummaryBar() {
  const { items, totalAmount, totalItems, removeItem, updateQuantity } = useCart()
  const navigate = useNavigate()
  const { shopSlug } = useParams<{ shopSlug: string }>()

  if (items.length === 0) return null

  return (
    <div style={styles.bar}>
      <div style={styles.items}>
        {items.map((item) => (
          <div key={item.product.id} style={styles.item}>
            <span>{item.product.name}</span>
            <div style={styles.controls}>
              <button style={styles.qtyBtn} onClick={() => updateQuantity(item.product.id, item.quantity - 1)}>−</button>
              <span>{item.quantity}</span>
              <button
                style={styles.qtyBtn}
                onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                disabled={item.quantity >= item.product.stock}
              >
                +
              </button>
              <button style={styles.removeBtn} onClick={() => removeItem(item.product.id)}>×</button>
            </div>
          </div>
        ))}
      </div>
      <div style={styles.footer}>
        <strong>Total: {formatCurrency(totalAmount)}</strong>
        <button style={styles.checkoutBtn} onClick={() => navigate(`/${shopSlug}/finalizar`)}>
          Finalizar pedido ({totalItems} {totalItems === 1 ? 'item' : 'itens'})
        </button>
      </div>
    </div>
  )
}

const styles = {
  bar: {
    position: 'fixed' as const,
    bottom: 0,
    left: 0,
    right: 0,
    background: '#1f2937',
    color: '#fff',
    padding: '16px',
    zIndex: 100,
  },
  items: { display: 'flex' as const, flexDirection: 'column' as const, gap: '6px', marginBottom: '12px' },
  item: { display: 'flex' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, fontSize: '0.875rem' },
  controls: { display: 'flex' as const, alignItems: 'center' as const, gap: '8px' },
  qtyBtn: { background: '#374151', color: '#fff', border: 'none', borderRadius: '4px', padding: '2px 8px', cursor: 'pointer' },
  removeBtn: { background: '#ef4444', color: '#fff', border: 'none', borderRadius: '4px', padding: '2px 8px', cursor: 'pointer' },
  footer: { display: 'flex' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const },
  checkoutBtn: {
    backgroundColor: '#16a34a',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontWeight: 700,
    fontSize: '0.95rem',
  },
}
