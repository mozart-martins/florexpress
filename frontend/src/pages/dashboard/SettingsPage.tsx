import { useEffect, useState } from 'react'
import { dashboardShopApi } from '../../api'
import type { DashboardShop } from '../../types'

interface SettingsForm {
  pix_key: string
  zip_code: string
  street: string
  number: string
  neighborhood: string
  city: string
  state: string
  complement: string
  pickup_notes: string
}

function toForm(shop: DashboardShop): SettingsForm {
  return {
    pix_key: shop.pix_key ?? '',
    zip_code: shop.zip_code ?? '',
    street: shop.street ?? '',
    number: shop.number ?? '',
    neighborhood: shop.neighborhood ?? '',
    city: shop.city ?? '',
    state: shop.state ?? '',
    complement: shop.complement ?? '',
    pickup_notes: shop.pickup_notes ?? '',
  }
}

function toPayload(form: SettingsForm): Record<string, string | null> {
  return Object.fromEntries(
    Object.entries(form).map(([k, v]) => [k, v === '' ? null : v])
  )
}

export function SettingsPage() {
  const [form, setForm] = useState<SettingsForm>({
    pix_key: '',
    zip_code: '',
    street: '',
    number: '',
    neighborhood: '',
    city: '',
    state: '',
    complement: '',
    pickup_notes: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [cepLoading, setCepLoading] = useState(false)
  const [cepError, setCepError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    dashboardShopApi.get().then((shop) => {
      setForm(toForm(shop))
      setLoading(false)
    })
  }, [])

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleZipCodeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const digits = e.target.value.replace(/\D/g, '')
    setForm((prev) => ({ ...prev, zip_code: digits }))
    setCepError(null)
    if (digits.length !== 8) return
    setCepLoading(true)
    try {
      const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`)
      const data = await response.json()
      if (data.erro) {
        setCepError('CEP não encontrado.')
        return
      }
      setForm((prev) => ({
        ...prev,
        street: data.logradouro ?? '',
        neighborhood: data.bairro ?? '',
        city: data.localidade ?? '',
        state: data.uf ?? '',
      }))
    } catch {
      setCepError('Erro ao buscar o CEP. Tente novamente.')
    } finally {
      setCepLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setSuccessMessage(null)
    setErrorMessage(null)
    try {
      await dashboardShopApi.update(toPayload(form))
      setSuccessMessage('Configurações salvas com sucesso!')
    } catch {
      setErrorMessage('Erro ao salvar. Tente novamente.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p>Carregando...</p>

  return (
    <div>
      <div style={styles.header}>
        <h1 style={styles.title}>Configurações</h1>
      </div>

      <form onSubmit={handleSubmit} style={styles.form}>
        <section id="financeiro" style={styles.section}>
          <h2 style={styles.sectionTitle}>Financeiro</h2>
          <label style={styles.label}>
            Chave PIX para recebimento das vendas
            <input
              name="pix_key"
              type="text"
              value={form.pix_key}
              onChange={handleChange}
              style={styles.input}
              placeholder="CPF, e-mail, telefone ou chave aleatória"
            />
          </label>
        </section>

        <section id="endereco" style={styles.section}>
          <h2 style={styles.sectionTitle}>Endereço</h2>
          <label style={styles.label}>
            CEP {cepLoading && <span style={styles.hint}>Buscando...</span>}
            <input
              name="zip_code"
              type="text"
              value={form.zip_code}
              onChange={handleZipCodeChange}
              style={styles.input}
              placeholder="00000000"
              maxLength={8}
            />
            {cepError && <span style={styles.error}>{cepError}</span>}
          </label>
          <div style={styles.row}>
            <label style={{ ...styles.label, flex: 3 }}>
              Rua / Avenida
              <input name="street" type="text" value={form.street} onChange={handleChange} style={styles.input} />
            </label>
            <label style={{ ...styles.label, flex: 1 }}>
              Número
              <input name="number" type="text" value={form.number} onChange={handleChange} style={styles.input} />
            </label>
          </div>
          <label style={styles.label}>
            Bairro
            <input name="neighborhood" type="text" value={form.neighborhood} onChange={handleChange} style={styles.input} />
          </label>
          <div style={styles.row}>
            <label style={{ ...styles.label, flex: 3 }}>
              Cidade
              <input name="city" type="text" value={form.city} onChange={handleChange} style={styles.input} />
            </label>
            <label style={{ ...styles.label, flex: 1 }}>
              Estado
              <input name="state" type="text" value={form.state} onChange={handleChange} style={styles.input} maxLength={2} placeholder="UF" />
            </label>
          </div>
          <label style={styles.label}>
            Complemento
            <input name="complement" type="text" value={form.complement} onChange={handleChange} style={styles.input} placeholder="Apto, sala, bloco..." />
          </label>
          <label style={styles.label}>
            Instruções para retirada de pedidos (opcional)
            <textarea
              name="pickup_notes"
              value={form.pickup_notes}
              onChange={handleChange}
              style={styles.textarea}
              placeholder="Ex: Entre pelo portão lateral, toque a campainha..."
              rows={3}
            />
          </label>
        </section>

        {successMessage && <p style={styles.success}>{successMessage}</p>}
        {errorMessage && <p style={styles.error}>{errorMessage}</p>}

        <button type="submit" disabled={saving} style={saving ? styles.btnDisabled : styles.btn}>
          {saving ? 'Salvando...' : 'Salvar configurações'}
        </button>
      </form>
    </div>
  )
}

const styles = {
  header: { marginBottom: '24px' },
  title: { margin: 0 },
  form: { display: 'flex' as const, flexDirection: 'column' as const, gap: '24px', maxWidth: '600px' },
  section: { background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '24px', display: 'flex' as const, flexDirection: 'column' as const, gap: '14px' },
  sectionTitle: { margin: '0 0 4px', fontSize: '1rem', fontWeight: 600, color: '#111827' },
  label: { display: 'flex' as const, flexDirection: 'column' as const, gap: '4px', fontSize: '0.875rem', fontWeight: 500 },
  input: { padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.9rem' },
  textarea: { padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.9rem', resize: 'vertical' as const },
  row: { display: 'flex' as const, gap: '12px' },
  hint: { fontWeight: 400, color: '#9ca3af', marginLeft: '8px' },
  error: { color: '#ef4444', fontSize: '0.85rem', margin: 0 },
  success: { color: '#16a34a', fontSize: '0.875rem', margin: 0 },
  btn: { backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', padding: '10px 20px', fontWeight: 700, cursor: 'pointer', fontSize: '1rem', alignSelf: 'flex-start' as const },
  btnDisabled: { backgroundColor: '#9ca3af', color: '#fff', border: 'none', borderRadius: '6px', padding: '10px 20px', fontWeight: 700, cursor: 'not-allowed', fontSize: '1rem', alignSelf: 'flex-start' as const },
}
