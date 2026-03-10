import { useParams } from 'react-router-dom'

export function ConfirmationPage() {
  const { shopSlug, orderNumber } = useParams<{ shopSlug: string; orderNumber: string }>()

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.icon}>✅</div>
        <h1 style={styles.title}>Pedido recebido!</h1>
        <p style={styles.message}>
          Seu pedido <strong>#{orderNumber}</strong> foi recebido com sucesso.
        </p>
        <p style={styles.subMessage}>
          A florista irá verificar o seu comprovante e confirmar o pedido em breve.
        </p>
        <a href={`/${shopSlug}`} style={styles.link}>
          Fazer outro pedido
        </a>
      </div>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', background: '#f9fafb', display: 'flex' as const, justifyContent: 'center' as const, alignItems: 'center' as const, padding: '24px' },
  card: { background: '#fff', borderRadius: '12px', padding: '40px', textAlign: 'center' as const, maxWidth: '440px', width: '100%', border: '1px solid #e5e7eb' },
  icon: { fontSize: '3rem', marginBottom: '16px' },
  title: { margin: '0 0 12px', color: '#16a34a', fontSize: '1.6rem' },
  message: { color: '#374151', marginBottom: '8px' },
  subMessage: { color: '#6b7280', fontSize: '0.9rem', marginBottom: '24px' },
  link: { display: 'inline-block', backgroundColor: '#16a34a', color: '#fff', padding: '10px 24px', borderRadius: '6px', textDecoration: 'none', fontWeight: 600 },
}
