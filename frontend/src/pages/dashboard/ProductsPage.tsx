import { useEffect, useState } from 'react'
import { dashboardProductsApi, dashboardCategoriesApi } from '../../api'
import type { DashboardProduct, ShopCategory } from '../../types'
import { formatCurrency } from '../../utils/format'

type ModalMode = 'create' | 'edit' | null

export function ProductsPage() {
  const [products, setProducts] = useState<DashboardProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [modalMode, setModalMode] = useState<ModalMode>(null)
  const [editingProduct, setEditingProduct] = useState<DashboardProduct | null>(null)
  const [categories, setCategories] = useState<ShopCategory[]>([])

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const [prods, cats] = await Promise.all([
      dashboardProductsApi.list(),
      dashboardCategoriesApi.list(),
    ])
    setProducts(prods)
    setCategories(cats)
    setLoading(false)
  }

  const openCreateModal = () => {
    setEditingProduct(null)
    setModalMode('create')
  }

  const openEditModal = (product: DashboardProduct) => {
    setEditingProduct(product)
    setModalMode('edit')
  }

  const closeModal = () => {
    setModalMode(null)
    setEditingProduct(null)
  }

  const handleSaved = (saved: DashboardProduct) => {
    setProducts((prev) => {
      const exists = prev.find((p) => p.id === saved.id)
      return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev]
    })
    closeModal()
  }

  const handleToggle = async (product: DashboardProduct) => {
    const updated = await dashboardProductsApi.toggle(product.id)
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
  }

  const handleStockAdjust = async (product: DashboardProduct, delta: number) => {
    const updated = await dashboardProductsApi.adjustStock(product.id, delta)
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
  }

  if (loading) return <p>Carregando produtos...</p>

  return (
    <div>
      <div style={styles.header}>
        <h1 style={styles.title}>Produtos</h1>
        <button onClick={openCreateModal} style={styles.createBtn}>+ Novo produto</button>
      </div>

      {products.length === 0 ? (
        <p style={styles.empty}>Nenhum produto cadastrado. Crie seu primeiro produto!</p>
      ) : (
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Produto</th>
                <th style={styles.th}>Preço</th>
                <th style={styles.th}>Estoque</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product, index) => (
                <tr key={product.id} style={index % 2 === 0 ? styles.row : styles.rowAlt}>
                  <td style={styles.td}>
                    <div style={styles.productName}>{product.name}</div>
                    {product.description && <div style={styles.productDesc}>{product.description}</div>}
                  </td>
                  <td style={styles.td}>{formatCurrency(product.price)}</td>
                  <td style={styles.td}>
                    <div style={styles.stockControl}>
                      <button onClick={() => handleStockAdjust(product, -1)} style={styles.stockBtn} disabled={product.stock <= 0}>−</button>
                      <span style={styles.stockNum}>{product.stock}</span>
                      <button onClick={() => handleStockAdjust(product, 1)} style={styles.stockBtn}>+</button>
                    </div>
                  </td>
                  <td style={styles.td}>
                    <button onClick={() => handleToggle(product)} style={product.is_active ? styles.activeBadge : styles.inactiveBadge}>
                      {product.is_active ? 'Ativo' : 'Inativo'}
                    </button>
                  </td>
                  <td style={styles.td}>
                    <button onClick={() => openEditModal(product)} style={styles.editBtn}>Editar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalMode && (
        <ProductFormModal
          product={editingProduct}
          categories={categories}
          onSaved={handleSaved}
          onClose={closeModal}
        />
      )}
    </div>
  )
}

interface ModalProps {
  product: DashboardProduct | null
  categories: ShopCategory[]
  onSaved: (product: DashboardProduct) => void
  onClose: () => void
}

function ProductFormModal({ product, categories, onSaved, onClose }: ModalProps) {
  const [name, setName] = useState(product?.name ?? '')
  const [description, setDescription] = useState(product?.description ?? '')
  const [price, setPrice] = useState(product?.price.toString() ?? '')
  const [stock, setStock] = useState(product?.stock.toString() ?? '0')
  const [categoryId, setCategoryId] = useState(product?.category_id ?? '')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageHovered, setImageHovered] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isEditMode = !!product

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      let saved: DashboardProduct
      if (isEditMode) {
        saved = await dashboardProductsApi.update(product.id, {
          name,
          description: description || undefined,
          price: parseFloat(price),
          category_id: categoryId || undefined,
        })
      } else {
        saved = await dashboardProductsApi.create({
          name,
          description: description || undefined,
          price: parseFloat(price),
          stock: parseInt(stock, 10),
          category_id: categoryId || undefined,
        })
      }
      if (imageFile) {
        saved = await dashboardProductsApi.uploadImage(saved.id, imageFile)
      }
      onSaved(saved)
    } catch {
      setError('Erro ao salvar produto. Verifique os dados e tente novamente.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>{isEditMode ? 'Editar produto' : 'Novo produto'}</h2>
          <button onClick={onClose} style={styles.closeBtn}>×</button>
        </div>
        <form onSubmit={handleSubmit} style={styles.modalForm}>
          <label style={styles.label}>
            Categoria
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              style={styles.input}
            >
              <option value="">Sem categoria</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </label>
          <label style={styles.label}>
            Nome *
            <input value={name} onChange={(e) => setName(e.target.value)} style={styles.input} required />
          </label>
          <label style={styles.label}>
            Descrição
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} style={{ ...styles.input, height: '70px' }} />
          </label>
          <label style={styles.label}>
            Preço (R$) *
            <input type="number" step="0.01" min="0" value={price} onChange={(e) => setPrice(e.target.value)} style={styles.input} required />
          </label>
          {!isEditMode && (
            <label style={styles.label}>
              Estoque inicial
              <input type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} style={styles.input} />
            </label>
          )}
          <div style={styles.label}>
            Foto do produto
            <div style={styles.fileUploadRow}>
              <input
                id="product-image"
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                style={styles.hiddenInput}
              />
              <label
                htmlFor="product-image"
                style={imageHovered ? styles.fileUploadBtnHover : styles.fileUploadBtn}
                onMouseEnter={() => setImageHovered(true)}
                onMouseLeave={() => setImageHovered(false)}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                {imageFile ? 'Trocar foto' : 'Selecionar foto'}
              </label>
              {imageFile
                ? <span style={styles.fileNameDisplay}>✓ {imageFile.name}</span>
                : <span style={styles.fileHint}>JPG, PNG ou WebP</span>
              }
            </div>
          </div>
          {error && <p style={styles.errorMsg}>{error}</p>}
          <div style={styles.modalActions}>
            <button type="button" onClick={onClose} style={styles.cancelBtn}>Cancelar</button>
            <button type="submit" disabled={saving} style={saving ? styles.saveBtnDisabled : styles.saveBtn}>
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const styles = {
  header: { display: 'flex' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, marginBottom: '20px' },
  title: { margin: 0 },
  createBtn: { backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', padding: '8px 16px', cursor: 'pointer', fontWeight: 600 },
  empty: { color: '#6b7280', textAlign: 'center' as const, marginTop: '40px' },
  tableWrapper: { overflowX: 'auto' as const },
  table: { width: '100%', borderCollapse: 'collapse' as const, background: '#fff', borderRadius: '8px', overflow: 'hidden' as const },
  th: { padding: '12px 14px', textAlign: 'left' as const, fontSize: '0.8rem', fontWeight: 600, color: '#6b7280', borderBottom: '1px solid #e5e7eb', background: '#f9fafb' },
  td: { padding: '12px 14px', borderBottom: '1px solid #f3f4f6', fontSize: '0.875rem', verticalAlign: 'middle' as const },
  row: { background: '#fff' },
  rowAlt: { background: '#dcfce7' },
  productName: { fontWeight: 500 },
  productDesc: { color: '#9ca3af', fontSize: '0.8rem', marginTop: '2px' },
  stockControl: { display: 'flex' as const, alignItems: 'center' as const, gap: '8px' },
  stockBtn: { background: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: '4px', padding: '2px 8px', cursor: 'pointer' },
  stockNum: { minWidth: '24px', textAlign: 'center' as const },
  activeBadge: { background: '#d1fae5', color: '#065f46', border: 'none', borderRadius: '9999px', padding: '3px 10px', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 },
  inactiveBadge: { background: '#f3f4f6', color: '#6b7280', border: 'none', borderRadius: '9999px', padding: '3px 10px', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 },
  editBtn: { background: 'none', border: '1px solid #d1d5db', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer', fontSize: '0.8rem' },
  overlay: { position: 'fixed' as const, inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex' as const, justifyContent: 'center' as const, alignItems: 'center' as const, zIndex: 200 },
  modal: { background: '#fff', borderRadius: '10px', padding: '24px', width: '100%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto' as const },
  modalHeader: { display: 'flex' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, marginBottom: '20px' },
  modalTitle: { margin: 0, fontSize: '1.1rem' },
  closeBtn: { background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#6b7280', lineHeight: 1 },
  modalForm: { display: 'flex' as const, flexDirection: 'column' as const, gap: '14px' },
  label: { display: 'flex' as const, flexDirection: 'column' as const, gap: '4px', fontSize: '0.875rem', fontWeight: 500 },
  input: { padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.9rem', resize: 'vertical' as const },
  errorMsg: { color: '#ef4444', fontSize: '0.85rem', margin: 0 },
  modalActions: { display: 'flex' as const, justifyContent: 'flex-end' as const, gap: '10px', marginTop: '8px' },
  cancelBtn: { background: 'none', border: '1px solid #d1d5db', borderRadius: '6px', padding: '8px 16px', cursor: 'pointer' },
  saveBtn: { backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', padding: '8px 16px', cursor: 'pointer', fontWeight: 600 },
  saveBtnDisabled: { backgroundColor: '#9ca3af', color: '#fff', border: 'none', borderRadius: '6px', padding: '8px 16px', cursor: 'not-allowed', fontWeight: 600 },
  hiddenInput: { display: 'none' },
  fileUploadRow: { display: 'flex' as const, alignItems: 'center' as const, gap: '12px', flexWrap: 'wrap' as const, marginTop: '2px' },
  fileUploadBtn: { display: 'inline-flex' as const, alignItems: 'center' as const, gap: '6px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', padding: '8px 14px', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' },
  fileUploadBtnHover: { display: 'inline-flex' as const, alignItems: 'center' as const, gap: '6px', backgroundColor: '#15803d', color: '#fff', border: 'none', borderRadius: '6px', padding: '8px 14px', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' },
  fileNameDisplay: { fontSize: '0.8rem', color: '#16a34a', fontWeight: 500 },
  fileHint: { fontSize: '0.8rem', color: '#9ca3af' },
}
