import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export function DashboardLayout() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div style={styles.layout}>
      <nav style={styles.nav}>
        <span style={styles.brand}>🌸 FlorExpress</span>
        <div style={styles.links}>
          <NavLink to="/dashboard/pedidos" style={navLinkStyle}>Pedidos</NavLink>
          <NavLink to="/dashboard/produtos" style={navLinkStyle}>Produtos</NavLink>
          <NavLink to="/dashboard/categorias" style={navLinkStyle}>Categorias</NavLink>
          <NavLink to="/dashboard/configuracoes" style={navLinkStyle}>Configurações</NavLink>
        </div>
        <button onClick={handleLogout} style={styles.logoutBtn}>Sair</button>
      </nav>
      <main style={styles.content}>
        <Outlet />
      </main>
    </div>
  )
}

function navLinkStyle({ isActive }: { isActive: boolean }) {
  return {
    color: isActive ? '#16a34a' : '#374151',
    fontWeight: isActive ? 700 : 400,
    textDecoration: 'none',
    fontSize: '0.95rem',
  }
}

const styles = {
  layout: { display: 'flex' as const, flexDirection: 'column' as const, minHeight: '100vh' },
  nav: {
    display: 'flex' as const,
    alignItems: 'center' as const,
    padding: '12px 24px',
    background: '#fff',
    borderBottom: '1px solid #e5e7eb',
    gap: '24px',
  },
  brand: { fontWeight: 700, fontSize: '1.1rem', marginRight: 'auto' },
  links: { display: 'flex' as const, gap: '20px' },
  logoutBtn: { background: 'none', border: '1px solid #d1d5db', borderRadius: '6px', padding: '6px 14px', cursor: 'pointer', fontSize: '0.875rem', color: '#374151' },
  content: { flex: 1, padding: '24px', background: '#f9fafb' },
}
