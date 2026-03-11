import type { Product } from '../types'
import { useCart } from '../contexts/CartContext'
import { formatCurrency } from '../utils/format'

interface Props {
  product: Product
  shopPhone: string | null
}

function buildWhatsAppUrl(phone: string, productName: string): string {
  const message = encodeURIComponent(`Olá! Tenho interesse neste produto: ${productName}`)
  return `https://wa.me/${phone}?text=${message}`
}

export function ProductCard({ product, shopPhone }: Props) {
  const { addItem, items } = useCart()
  const cartItem = items.find((i) => i.product.id === product.id)
  const isOutOfStock = product.stock === 0
  const isPriceOnConsultation = Number(product.price) === 0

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
          {isPriceOnConsultation ? (
            <div style={styles.columnLayout}>
              <span style={styles.consultationLabel}>Preço sob consulta</span>
              {shopPhone && (
                <a
                  href={buildWhatsAppUrl(shopPhone, product.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={styles.whatsappButton}
                >
                  Consultar preço no WhatsApp
                </a>
              )}
            </div>
          ) : (
            <>
              <span style={styles.price}>{formatCurrency(product.price)}</span>
              <div style={styles.columnLayout}>
                <button
                  onClick={() => addItem(product)}
                  disabled={isOutOfStock}
                  style={isOutOfStock ? styles.buttonDisabled : styles.button}
                >
                  {isOutOfStock ? 'Sem estoque' : cartItem ? `No carrinho (${cartItem.quantity})` : 'Adicionar'}
                </button>
                {shopPhone && !isOutOfStock && (
                  <a
                    href={buildWhatsAppUrl(shopPhone, product.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={styles.whatsappButton}
                  >
                    Consultar no WhatsApp
                  </a>
                )}
              </div>
            </>
          )}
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
    marginTop: '8px',
  },
  columnLayout: {
    display: 'flex' as const,
    flexDirection: 'column' as const,
    gap: '6px',
  },
  consultationLabel: {
    fontWeight: 600,
    fontSize: '0.95rem',
    color: '#6b7280',
    fontStyle: 'italic' as const,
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
  whatsappButton: {
    display: 'inline-block' as const,
    backgroundColor: '#25d366',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '8px 14px',
    cursor: 'pointer',
    fontSize: '0.875rem',
    fontWeight: 600,
    textDecoration: 'none',
    width: '100%',
    textAlign: 'center' as const,
  },
}
