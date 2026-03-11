import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { storefrontApi } from '../../api'
import type { Shop, Product } from '../../types'
import { ProductCard } from '../../components/ProductCard'
import { CartSummaryBar } from '../../components/CartSummaryBar'

export function CatalogPage() {
  const { shopSlug } = useParams<{ shopSlug: string }>()
  const [shop, setShop] = useState<Shop | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!shopSlug) return
    loadShopAndProducts(shopSlug)
  }, [shopSlug])

  async function loadShopAndProducts(slug: string) {
    try {
      const [shopData, productsData] = await Promise.all([
        storefrontApi.getShop(slug),
        storefrontApi.listProducts(slug),
      ])
      setShop(shopData)
      setProducts(productsData)
    } catch {
      setNotFound(true)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div style={styles.centered}>Carregando...</div>
  if (notFound) return <div style={styles.centered}>Loja não encontrada.</div>

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.shopName}>{shop?.name}</h1>
      </header>
      <main style={styles.main}>
        {products.length === 0 ? (
          <p style={styles.empty}>Nenhum produto disponível no momento.</p>
        ) : (
          <div style={styles.grid}>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} shopPhone={shop?.phone ?? null} />
            ))}
          </div>
        )}
      </main>
      <CartSummaryBar />
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', background: '#f9fafb', paddingBottom: '200px' },
  header: { background: '#16a34a', color: '#fff', padding: '24px', textAlign: 'center' as const },
  shopName: { margin: 0, fontSize: '1.8rem' },
  main: { maxWidth: '1100px', margin: '0 auto', padding: '24px 16px' },
  grid: { display: 'grid' as const, gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' },
  empty: { textAlign: 'center' as const, color: '#6b7280', marginTop: '40px' },
  centered: { display: 'flex' as const, justifyContent: 'center' as const, alignItems: 'center' as const, minHeight: '50vh', color: '#6b7280' },
}
