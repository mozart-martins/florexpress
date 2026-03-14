import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { signupApi } from '../../api'
import { useAuth } from '../../contexts/AuthContext'
import type { SignupPayload } from '../../types'

interface SuccessState {
  slug: string
  access_token: string
}

const INITIAL_FORM: SignupPayload = { name: '', city: '', phone: '', pix_key: '', email: '', password: '' }

export function SignupPage() {
  const navigate = useNavigate()
  const { loginWithToken } = useAuth()
  const [form, setForm] = useState<SignupPayload>(INITIAL_FORM)
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [success, setSuccess] = useState<SuccessState | null>(null)
  const [copied, setCopied] = useState(false)

  const catalogUrl = success ? `florexpress.com.br/${success.slug}` : ''

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setErrorMessage(null)
    try {
      const response = await signupApi.signup(form)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      setSuccess({ slug: response.slug, access_token: response.access_token })
    } catch (err: any) {
      const detail = err.response?.data?.detail
      setErrorMessage(detail ?? 'Erro ao criar conta. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  async function handleCopyLink() {
    await navigator.clipboard.writeText(`https://${catalogUrl}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleGoToDashboard() {
    loginWithToken(success!.access_token)
    navigate('/dashboard/pedidos')
  }

  if (success) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <h1 style={styles.title}>FlorExpress</h1>
          <p style={{ ...styles.subtitle, color: '#16a34a', fontWeight: 600 }}>
            Seu catálogo foi criado com sucesso!
          </p>
          <div style={styles.catalogBox}>
            <span style={styles.catalogUrl}>{catalogUrl}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' }}>
            <button onClick={handleCopyLink} style={styles.btnOutline}>
              {copied ? 'Link copiado!' : 'Copiar link'}
            </button>
            <button onClick={handleGoToDashboard} style={styles.btn}>
              Ir para o painel
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>FlorExpress</h1>
        <p style={styles.subtitle}>Crie sua floricultura online</p>
        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>
            Nome da floricultura
            <input name="name" type="text" value={form.name} onChange={handleChange} style={styles.input} required />
          </label>
          <label style={styles.label}>
            Cidade
            <input name="city" type="text" value={form.city} onChange={handleChange} style={styles.input} required />
          </label>
          <label style={styles.label}>
            WhatsApp
            <input name="phone" type="tel" value={form.phone} onChange={handleChange} style={styles.input} required />
          </label>
          <label style={styles.label}>
            Chave PIX
            <input name="pix_key" type="text" value={form.pix_key} onChange={handleChange} style={styles.input} required />
          </label>
          <label style={styles.label}>
            E-mail
            <input name="email" type="email" value={form.email} onChange={handleChange} style={styles.input} required />
          </label>
          <label style={styles.label}>
            Senha
            <input name="password" type="password" value={form.password} onChange={handleChange} style={styles.input} required />
          </label>
          {errorMessage && <p style={styles.error}>{errorMessage}</p>}
          <button type="submit" disabled={loading} style={loading ? styles.btnDisabled : styles.btn}>
            {loading ? 'Criando conta...' : 'Criar conta'}
          </button>
        </form>
        <p style={styles.linkText}>
          Já tem uma conta?{' '}
          <Link to="/login" style={styles.link}>Entrar</Link>
        </p>
      </div>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', background: '#f0fdf4', display: 'flex' as const, justifyContent: 'center' as const, alignItems: 'center' as const },
  card: { background: '#fff', padding: '40px', borderRadius: '12px', border: '1px solid #e5e7eb', width: '100%', maxWidth: '380px' },
  title: { margin: '0 0 4px', color: '#16a34a', textAlign: 'center' as const },
  subtitle: { margin: '0 0 24px', color: '#6b7280', textAlign: 'center' as const, fontSize: '0.9rem' },
  form: { display: 'flex' as const, flexDirection: 'column' as const, gap: '14px' },
  label: { display: 'flex' as const, flexDirection: 'column' as const, gap: '4px', fontSize: '0.875rem', fontWeight: 500 },
  input: { padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.9rem' },
  error: { color: '#ef4444', fontSize: '0.85rem', margin: 0 },
  btn: { backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', padding: '10px', fontWeight: 700, cursor: 'pointer', fontSize: '1rem' },
  btnDisabled: { backgroundColor: '#9ca3af', color: '#fff', border: 'none', borderRadius: '6px', padding: '10px', fontWeight: 700, cursor: 'not-allowed', fontSize: '1rem' },
  btnOutline: { backgroundColor: '#fff', color: '#16a34a', border: '1px solid #16a34a', borderRadius: '6px', padding: '10px', fontWeight: 700, cursor: 'pointer', fontSize: '1rem' },
  catalogBox: { background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '12px 16px', margin: '4px 0 8px', textAlign: 'center' as const },
  catalogUrl: { color: '#15803d', fontWeight: 600, fontSize: '0.9rem', wordBreak: 'break-all' as const },
  linkText: { marginTop: '16px', textAlign: 'center' as const, fontSize: '0.85rem', color: '#6b7280' },
  link: { color: '#16a34a', fontWeight: 600, textDecoration: 'none' },
}
