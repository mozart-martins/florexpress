import { useEffect, useState } from 'react'
import { dashboardCategoriesApi } from '../../api'
import type { ShopCategory } from '../../types'

export function CategoriesPage() {
  const [categories, setCategories] = useState<ShopCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [newName, setNewName] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => { loadCategories() }, [])

  async function loadCategories() {
    const data = await dashboardCategoriesApi.list()
    setCategories(data)
    setLoading(false)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    setSaving(true)
    setError(null)
    try {
      const created = await dashboardCategoriesApi.create(newName.trim())
      setCategories((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)))
      setNewName('')
    } catch {
      setError('Já existe uma categoria com esse nome.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    await dashboardCategoriesApi.delete(id)
    setCategories((prev) => prev.filter((c) => c.id !== id))
  }

  if (loading) return <p>Carregando categorias...</p>

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Categorias</h1>
      <p style={styles.subtitle}>
        Categorias são usadas para organizar seus produtos no catálogo.
      </p>

      <form onSubmit={handleCreate} style={styles.form}>
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Nome da nova categoria"
          style={styles.input}
          maxLength={80}
        />
        <button type="submit" disabled={saving || !newName.trim()} style={styles.addBtn}>
          {saving ? 'Adicionando...' : '+ Adicionar'}
        </button>
      </form>
      {error && <p style={styles.error}>{error}</p>}

      {categories.length === 0 ? (
        <p style={styles.empty}>Nenhuma categoria cadastrada.</p>
      ) : (
        <ul style={styles.list}>
          {categories.map((cat) => (
            <li key={cat.id} style={styles.item}>
              <span style={styles.itemName}>{cat.name}</span>
              <button onClick={() => handleDelete(cat.id)} style={styles.deleteBtn}>Remover</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const styles = {
  page: { maxWidth: '540px' },
  title: { margin: '0 0 4px' },
  subtitle: { margin: '0 0 24px', color: '#6b7280', fontSize: '0.9rem' },
  form: { display: 'flex' as const, gap: '8px', marginBottom: '8px' },
  input: {
    flex: 1,
    padding: '8px 12px',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontSize: '0.9rem',
    outline: 'none',
  },
  addBtn: {
    background: '#16a34a',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '8px 16px',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '0.875rem',
    whiteSpace: 'nowrap' as const,
  },
  error: { color: '#dc2626', fontSize: '0.85rem', margin: '0 0 12px' },
  empty: { color: '#6b7280', marginTop: '24px' },
  list: { listStyle: 'none', padding: 0, margin: '16px 0 0' },
  item: {
    display: 'flex' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    padding: '10px 14px',
    background: '#fff',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    marginBottom: '8px',
  },
  itemName: { fontSize: '0.9rem', fontWeight: 500 },
  deleteBtn: {
    background: 'none',
    border: '1px solid #fca5a5',
    color: '#dc2626',
    borderRadius: '6px',
    padding: '4px 10px',
    cursor: 'pointer',
    fontSize: '0.8rem',
  },
}
