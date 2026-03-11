import type { Product } from '../types'
import { useCart } from '../contexts/CartContext'
import { formatCurrency } from '../utils/format'

interface Props {
  product: Product
}

export function ProductCard({ product }: Props) {
  const { addItem, items } = useCart()
  const cartItem = items.find((i) => i.product.id === product.id)
  const isOutOfStock = product.stock === 0

  return (
    <div style={styles.card}>
      {product.image_path && (
        <img
          src={`/uploads/${product.image_path}`}
          alt={product.name}
          style={styles.image}
        />
      )}
      <div style={styles.body}>
        <h3 style={styles.name}>{product.name}</h3>
        {product.description && <p style={styles.description}>{product.description}</p>}
        <div style={styles.footer}>
          <span style={styles.price}>{formatCurrency(product.price)}</span>
          <button
            onClick={() => addItem(product)}
            disabled={isOutOfStock}
            style={isOutOfStock ? styles.buttonDisabled : styles.button}
          >
            {isOutOfStock ? 'Sem estoque' : cartItem ? `No carrinho (${cartItem.quantity})` : 'Adicionar'}
          </button>
        </div>
      </div>
    </div>
  )
}

const styles = {
  card: {
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    overflow: 'hidden' as const,
    display: 'flex' as const,
    flexDirection: 'column' as const,
    background: '#fff',
  },
  image: {
    width: '100%',
    height: '320px',
    objectFit: 'contain' as const,
    objectPosition: 'center',
    background: '#f9f9f9',
  },
  body: {
    padding: '16px',
    display: 'flex' as const,
    flexDirection: 'column' as const,
    gap: '8px',
    flex: 1,
  },
  name: { margin: 0, fontSize: '1rem', fontWeight: 600 },
  description: { margin: 0, fontSize: '0.875rem', color: '#6b7280', flex: 1 },
  footer: {
    display: 'flex' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginTop: '8px',
  },
  price: { fontWeight: 700, fontSize: '1.1rem', color: '#16a34a' },
  button: {
    backgroundColor: '#16a34a',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '8px 14px',
    cursor: 'pointer',
    fontSize: '0.875rem',
  },
  buttonDisabled: {
    backgroundColor: '#d1d5db',
    color: '#9ca3af',
    border: 'none',
    borderRadius: '6px',
    padding: '8px 14px',
    cursor: 'not-allowed',
    fontSize: '0.875rem',
  },
}
