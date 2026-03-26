import { useState, useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export function DashboardLayout() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <div style={styles.layout}>
      <nav style={styles.nav}>
        <span style={styles.brand}>🌸 FlorExpress</span>

        {isMobile ? (
          <button onClick={() => setMenuOpen((o) => !o)} style={styles.hamburger} aria-label="Menu">
            <span style={styles.bar} />
            <span style={styles.bar} />
            <span style={styles.bar} />
          </button>
        ) : (
          <div style={styles.links}>
            <NavLink to="/dashboard/pedidos" style={navLinkStyle}>Pedidos</NavLink>
            <NavLink to="/dashboard/produtos" style={navLinkStyle}>Produtos</NavLink>
            <NavLink to="/dashboard/categorias" style={navLinkStyle}>Categorias</NavLink>
            <NavLink to="/dashboard/configuracoes" style={navLinkStyle}>Configurações</NavLink>
          </div>
        )}

        {!isMobile && (
          <button onClick={handleLogout} style={styles.logoutBtn}>Sair</button>
        )}
      </nav>

      {isMobile && menuOpen && (
        <div style={styles.mobileMenu}>
          <NavLink to="/dashboard/pedidos" style={navLinkStyle} onClick={closeMenu}>Pedidos</NavLink>
          <NavLink to="/dashboard/produtos" style={navLinkStyle} onClick={closeMenu}>Produtos</NavLink>
          <NavLink to="/dashboard/categorias" style={navLinkStyle} onClick={closeMenu}>Categorias</NavLink>
          <NavLink to="/dashboard/configuracoes" style={navLinkStyle} onClick={closeMenu}>Configurações</NavLink>
          <button onClick={handleLogout} style={styles.logoutBtnMobile}>Sair</button>
        </div>
      )}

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
  logoutBtnMobile: { background: 'none', border: '1px solid #d1d5db', borderRadius: '6px', padding: '10px 14px', cursor: 'pointer', fontSize: '0.95rem', color: '#374151', textAlign: 'left' as const },
  hamburger: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex' as const, flexDirection: 'column' as const, gap: '5px' },
  bar: { display: 'block', width: '22px', height: '2px', background: '#374151', borderRadius: '2px' },
  mobileMenu: {
    background: '#fff',
    borderBottom: '1px solid #e5e7eb',
    display: 'flex' as const,
    flexDirection: 'column' as const,
    padding: '8px 24px 16px',
    gap: '4px',
  },
  content: { flex: 1, padding: '24px', background: '#f9fafb' },
}
