import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMessage(null)
    try {
      await login(email, password)
      navigate('/dashboard/pedidos')
    } catch {
      setErrorMessage('E-mail ou senha inválidos.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>FlorExpress</h1>
        <p style={styles.subtitle}>Painel da florista</p>
        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>
            E-mail
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
              required
              autoFocus
            />
          </label>
          <label style={styles.label}>
            Senha
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              required
            />
          </label>
          {errorMessage && <p style={styles.error}>{errorMessage}</p>}
          <button type="submit" disabled={loading} style={loading ? styles.btnDisabled : styles.btn}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
        <p style={styles.linkText}>
          Ainda não tem uma conta?{' '}
          <Link to="/cadastro" style={styles.link}>Criar conta gratuita</Link>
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
  linkText: { marginTop: '16px', textAlign: 'center' as const, fontSize: '0.85rem', color: '#6b7280' },
  link: { color: '#16a34a', fontWeight: 600, textDecoration: 'none' },
}
