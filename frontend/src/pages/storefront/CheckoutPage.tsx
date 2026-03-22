import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { ptBR } from 'date-fns/locale'
import { storefrontApi } from '../../api'
import { useCart } from '../../contexts/CartContext'
import type { CheckoutFormData, Shop } from '../../types'
import { formatCurrency } from '../../utils/format'

export function CheckoutPage() {
  const { shopSlug } = useParams<{ shopSlug: string }>()
  const { items, totalAmount, clearCart } = useCart()
  const navigate = useNavigate()
  const [paymentProof, setPaymentProof] = useState<File | null>(null)
  const [proofHovered, setProofHovered] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [shop, setShop] = useState<Shop | null>(null)
  const [orderType, setOrderType] = useState<'delivery' | 'pickup'>('delivery')
  const [deliveryFee, setDeliveryFee] = useState(0)
  const [cepLoading, setCepLoading] = useState(false)
  const [cepError, setCepError] = useState<string | null>(null)

  useEffect(() => {
    storefrontApi.getShop(shopSlug!).then(setShop).catch(() => {})
  }, [shopSlug])

  const { register, handleSubmit, control, setValue, formState: { errors } } = useForm<CheckoutFormData>()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPaymentProof(e.target.files?.[0] ?? null)
  }

  const handleCepChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '')
    setValue('delivery_zip_code', digits)
    setCepError(null)
    if (digits.length !== 8) return
    setCepLoading(true)
    const addressFound = await lookupAndFillAddress(digits)
    if (addressFound) await refreshDeliveryFee(digits)
    setCepLoading(false)
  }

  async function lookupAndFillAddress(zipCode: string): Promise<boolean> {
    try {
      const response = await fetch(`https://viacep.com.br/ws/${zipCode}/json/`)
      const data = await response.json()
      if (data.erro) {
        setCepError('CEP não encontrado.')
        return false
      }
      setValue('delivery_street', data.logradouro ?? '')
      setValue('delivery_neighborhood', data.bairro ?? '')
      setValue('delivery_city', data.localidade ?? '')
      setValue('delivery_state', data.uf ?? '')
      return true
    } catch {
      setCepError('Erro ao buscar o CEP. Tente novamente.')
      return false
    }
  }

  async function refreshDeliveryFee(zipCode: string): Promise<void> {
    try {
      const { fee } = await storefrontApi.getDeliveryFee(shopSlug!, zipCode)
      setDeliveryFee(fee)
    } catch {
      setDeliveryFee(0)
    }
  }

  const onSubmit = async (data: CheckoutFormData) => {
    setSubmitting(true)
    setErrorMessage(null)
    try {
      const order = await submitOrder(data)
      clearCart()
      navigate(`/${shopSlug}/confirmacao/${order.order_number}`)
    } catch (err: unknown) {
      const message = extractErrorMessage(err)
      setErrorMessage(message)
    } finally {
      setSubmitting(false)
    }
  }

  async function submitOrder(data: CheckoutFormData) {
    const orderPayload = buildOrderPayload(data)
    const formData = new FormData()
    formData.append('order_data', JSON.stringify(orderPayload))
    if (paymentProof) formData.append('payment_proof', paymentProof)
    return storefrontApi.placeOrder(shopSlug!, formData)
  }

  function buildOrderPayload(data: CheckoutFormData) {
    const isDelivery = orderType === 'delivery'
    return {
      order_type: isDelivery ? 'DELIVERY' : 'PICKUP',
      delivery_date: data.delivery_date.toISOString().split('T')[0],
      delivery_time: `${data.delivery_time.getHours().toString().padStart(2, '0')}:${data.delivery_time.getMinutes().toString().padStart(2, '0')}:00`,
      delivery_zip_code: isDelivery ? data.delivery_zip_code ?? null : null,
      delivery_street: isDelivery ? data.delivery_street ?? null : null,
      delivery_number: isDelivery ? data.delivery_number ?? null : null,
      delivery_neighborhood: isDelivery ? data.delivery_neighborhood ?? null : null,
      delivery_city: isDelivery ? data.delivery_city ?? null : null,
      delivery_state: isDelivery ? data.delivery_state ?? null : null,
      delivery_complement: isDelivery ? data.delivery_complement ?? null : null,
      delivery_notes: isDelivery ? data.delivery_notes ?? null : null,
      sender_name: data.sender_name,
      sender_phone: data.sender_phone,
      receiver_name: isDelivery ? data.receiver_name ?? null : null,
      receiver_phone: isDelivery ? data.receiver_phone ?? null : null,
      card_message: data.card_message || null,
      items: items.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
    }
  }

  if (items.length === 0) {
    return <div style={styles.centered}>Seu carrinho está vazio. <a href={`/${shopSlug}`}>Voltar à loja</a></div>
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.title}>Finalizar Pedido</h1>
      </header>
      <main style={styles.main}>
        <div style={styles.summary}>
          <h2 style={styles.sectionTitle}>Resumo do pedido</h2>
          {items.map((item) => (
            <div key={item.product.id} style={styles.summaryRow}>
              <span>{item.product.name} × {item.quantity}</span>
              <span>{formatCurrency(item.product.price * item.quantity)}</span>
            </div>
          ))}
          <div style={styles.summaryRow}>
            <span>Frete</span>
            <span>{formatCurrency(orderType === 'delivery' ? deliveryFee : 0)}</span>
          </div>
          <div style={styles.totalRow}>
            <strong>Total</strong>
            <strong>{formatCurrency(totalAmount + (orderType === 'delivery' ? deliveryFee : 0))}</strong>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} style={styles.form}>
          <h2 style={styles.sectionTitle}>Tipo do pedido</h2>
          <div style={styles.orderTypeRow}>
            <label style={styles.radioLabel}>
              <input type="radio" value="delivery" checked={orderType === 'delivery'} onChange={() => setOrderType('delivery')} />
              Entrega
            </label>
            <label style={styles.radioLabel}>
              <input type="radio" value="pickup" checked={orderType === 'pickup'} onChange={() => setOrderType('pickup')} />
              Retirada na loja
            </label>
          </div>

          <h2 style={styles.sectionTitle}>
            {orderType === 'delivery' ? 'Dados de entrega' : 'Dados da retirada'}
          </h2>

          <label style={styles.label}>
            {orderType === 'delivery' ? 'Data de entrega *' : 'Data da retirada *'}
            <Controller
              name="delivery_date"
              control={control}
              rules={{ required: 'Informe a data de entrega' }}
              render={({ field }) => (
                <DatePicker
                  selected={field.value}
                  onChange={field.onChange}
                  dateFormat="dd/MM/yyyy"
                  locale={ptBR}
                  minDate={new Date()}
                  placeholderText="Selecione a data"
                  wrapperClassName="datepicker-wrapper"
                  customInput={<input style={styles.input} />}
                />
              )}
            />
            {errors.delivery_date && <span style={styles.error}>{errors.delivery_date.message}</span>}
          </label>

          <label style={styles.label}>
            {orderType === 'delivery' ? 'Horário de entrega *' : 'Horário da retirada *'}
            <Controller
              name="delivery_time"
              control={control}
              rules={{ required: 'Informe o horário de entrega' }}
              render={({ field }) => (
                <DatePicker
                  selected={field.value}
                  onChange={field.onChange}
                  showTimeSelect
                  showTimeSelectOnly
                  timeIntervals={30}
                  timeCaption="Horário"
                  dateFormat="HH:mm"
                  locale={ptBR}
                  placeholderText="Selecione o horário"
                  customInput={<input style={styles.input} />}
                />
              )}
            />
            {errors.delivery_time && <span style={styles.error}>{errors.delivery_time.message}</span>}
          </label>

          {orderType === 'delivery' && (
            <>
              <h2 style={styles.sectionTitle}>Endereço de entrega</h2>

              <label style={styles.label}>
                CEP *
                <input
                  {...register('delivery_zip_code', { required: 'Informe o CEP' })}
                  style={styles.input}
                  placeholder="00000000"
                  inputMode="numeric"
                  maxLength={8}
                  onChange={handleCepChange}
                />
                {cepLoading && <span style={styles.hint}>Buscando endereço...</span>}
                {cepError && <span style={styles.error}>{cepError}</span>}
                {errors.delivery_zip_code && <span style={styles.error}>{errors.delivery_zip_code.message}</span>}
              </label>

              <label style={styles.label}>
                Rua *
                <input
                  {...register('delivery_street', { required: 'Informe a rua' })}
                  style={styles.input}
                  placeholder="Nome da rua"
                />
                {errors.delivery_street && <span style={styles.error}>{errors.delivery_street.message}</span>}
              </label>

              <label style={styles.label}>
                Número *
                <input
                  {...register('delivery_number', { required: 'Informe o número' })}
                  style={styles.input}
                  placeholder="Ex: 120"
                />
                {errors.delivery_number && <span style={styles.error}>{errors.delivery_number.message}</span>}
              </label>

              <label style={styles.label}>
                Bairro *
                <input
                  {...register('delivery_neighborhood', { required: 'Informe o bairro' })}
                  style={styles.input}
                  placeholder="Nome do bairro"
                />
                {errors.delivery_neighborhood && <span style={styles.error}>{errors.delivery_neighborhood.message}</span>}
              </label>

              <label style={styles.label}>
                Cidade *
                <input
                  {...register('delivery_city', { required: 'Informe a cidade' })}
                  style={styles.input}
                  placeholder="Nome da cidade"
                />
                {errors.delivery_city && <span style={styles.error}>{errors.delivery_city.message}</span>}
              </label>

              <label style={styles.label}>
                Estado *
                <input
                  {...register('delivery_state', { required: 'Informe o estado' })}
                  style={styles.input}
                  placeholder="Ex: SP"
                  maxLength={2}
                />
                {errors.delivery_state && <span style={styles.error}>{errors.delivery_state.message}</span>}
              </label>

              <label style={styles.label}>
                Complemento (opcional)
                <input
                  {...register('delivery_complement')}
                  style={styles.input}
                  placeholder="Apto, bloco, referência..."
                />
              </label>

              <label style={styles.label}>
                Observações para entrega (opcional)
                <input
                  {...register('delivery_notes')}
                  style={styles.input}
                  placeholder="Instruções para o entregador"
                />
              </label>
            </>
          )}

          <h2 style={styles.sectionTitle}>{orderType === 'delivery' ? 'Remetente e Destinatário' : 'Seus dados'}</h2>

          <label style={styles.label}>
            {orderType === 'delivery' ? 'Nome de quem envia *' : 'Seu nome *'}
            <input
              {...register('sender_name', { required: orderType === 'delivery' ? 'Informe o nome de quem envia' : 'Informe seu nome' })}
              style={styles.input}
              placeholder="Quem está enviando"
            />
            {errors.sender_name && <span style={styles.error}>{errors.sender_name.message}</span>}
          </label>

          <label style={styles.label}>
            {orderType === 'delivery' ? 'Telefone de quem envia *' : 'Seu telefone *'}
            <input
              {...register('sender_phone', { required: orderType === 'delivery' ? 'Informe o telefone de quem envia' : 'Informe seu telefone' })}
              style={styles.input}
              placeholder="(11) 99999-9999"
              type="tel"
            />
            {errors.sender_phone && <span style={styles.error}>{errors.sender_phone.message}</span>}
          </label>

          {orderType === 'delivery' && (
            <>
              <label style={styles.label}>
                Nome do destinatário *
                <input
                  {...register('receiver_name', { required: orderType === 'delivery' ? 'Informe o nome do destinatário' : false })}
                  style={styles.input}
                  placeholder="Quem vai receber"
                />
                {errors.receiver_name && <span style={styles.error}>{errors.receiver_name.message}</span>}
              </label>

              <label style={styles.label}>
                Telefone do destinatário *
                <input
                  {...register('receiver_phone', { required: orderType === 'delivery' ? 'Informe o telefone do destinatário' : false })}
                  style={styles.input}
                  placeholder="(11) 99999-9999"
                  type="tel"
                />
                {errors.receiver_phone && <span style={styles.error}>{errors.receiver_phone.message}</span>}
              </label>
            </>
          )}

          <label style={styles.label}>
            Mensagem do cartão (opcional)
            <textarea
              {...register('card_message')}
              style={{ ...styles.input, height: '80px', resize: 'vertical' }}
              placeholder="Escreva uma mensagem especial..."
            />
          </label>

          <h2 style={styles.sectionTitle}>Comprovante de pagamento</h2>
          {shop?.pix_key && (
            <div style={styles.pixBox}>
              <span style={styles.pixLabel}>Chave Pix</span>
              <div style={styles.pixRow}>
                <span style={styles.pixValue}>{shop.pix_key}</span>
                <button
                  type="button"
                  title="Copiar chave Pix"
                  style={styles.copyBtn}
                  onClick={() => navigator.clipboard.writeText(shop.pix_key!)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                </button>
              </div>
            </div>
          )}
          <div style={styles.label}>
            Comprovante de pagamento
            <div style={styles.fileUploadRow}>
              <input
                id="payment-proof"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                onChange={handleFileChange}
                style={styles.hiddenInput}
              />
              <label
                htmlFor="payment-proof"
                style={proofHovered ? styles.fileUploadBtnHover : styles.fileUploadBtn}
                onMouseEnter={() => setProofHovered(true)}
                onMouseLeave={() => setProofHovered(false)}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                Selecionar arquivo
              </label>
              {paymentProof
                ? <span style={styles.fileNameDisplay}>✓ {paymentProof.name}</span>
                : <span style={styles.fileHint}>JPG, PNG ou PDF · máx. 5 MB</span>
              }
            </div>
          </div>

          {errorMessage && <p style={styles.errorBlock}>{errorMessage}</p>}

          <button type="submit" disabled={submitting} style={submitting ? styles.buttonDisabled : styles.button}>
            {submitting ? 'Enviando...' : 'Confirmar pedido'}
          </button>
        </form>
      </main>
    </div>
  )
}

function extractErrorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'response' in err) {
    const response = (err as { response?: { data?: { detail?: string } } }).response
    return response?.data?.detail ?? 'Erro ao enviar pedido. Tente novamente.'
  }
  return 'Erro ao enviar pedido. Tente novamente.'
}

const styles = {
  page: { minHeight: '100vh', background: '#f9fafb' },
  header: { background: '#16a34a', color: '#fff', padding: '20px', textAlign: 'center' as const },
  title: { margin: 0, fontSize: '1.5rem' },
  main: { maxWidth: '640px', margin: '0 auto', padding: '24px 16px' },
  summary: { background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '16px', marginBottom: '24px' },
  summaryRow: { display: 'flex' as const, justifyContent: 'space-between' as const, padding: '4px 0', fontSize: '0.9rem' },
  totalRow: { display: 'flex' as const, justifyContent: 'space-between' as const, padding: '8px 0 0', borderTop: '1px solid #e5e7eb', marginTop: '8px' },
  form: { display: 'flex' as const, flexDirection: 'column' as const, gap: '16px' },
  sectionTitle: { fontSize: '1rem', fontWeight: 600, margin: '8px 0 0', color: '#374151' },
  label: { display: 'flex' as const, flexDirection: 'column' as const, gap: '4px', fontSize: '0.875rem', fontWeight: 500, color: '#374151' },
  input: { padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.9rem', width: '100%', boxSizing: 'border-box' as const },
  hiddenInput: { display: 'none' },
  fileUploadRow: { display: 'flex' as const, alignItems: 'center' as const, gap: '12px', flexWrap: 'wrap' as const, marginTop: '6px' },
  fileUploadBtn: { display: 'inline-flex' as const, alignItems: 'center' as const, gap: '6px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', padding: '8px 14px', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' },
  fileUploadBtnHover: { display: 'inline-flex' as const, alignItems: 'center' as const, gap: '6px', backgroundColor: '#15803d', color: '#fff', border: 'none', borderRadius: '6px', padding: '8px 14px', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' },
  fileNameDisplay: { fontSize: '0.875rem', color: '#16a34a', fontWeight: 500 },
  fileHint: { fontSize: '0.8rem', color: '#9ca3af' },
  hint: { color: '#6b7280', fontSize: '0.8rem' },
  error: { color: '#ef4444', fontSize: '0.8rem' },
  errorBlock: { color: '#ef4444', background: '#fef2f2', padding: '10px', borderRadius: '6px', fontSize: '0.875rem' },
  button: { backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', padding: '12px', cursor: 'pointer', fontWeight: 700, fontSize: '1rem' },
  buttonDisabled: { backgroundColor: '#9ca3af', color: '#fff', border: 'none', borderRadius: '6px', padding: '12px', cursor: 'not-allowed', fontWeight: 700, fontSize: '1rem' },
  centered: { display: 'flex' as const, justifyContent: 'center' as const, alignItems: 'center' as const, minHeight: '50vh', gap: '8px' },
  orderTypeRow: { display: 'flex' as const, gap: '24px' },
  radioLabel: { display: 'flex' as const, alignItems: 'center' as const, gap: '6px', fontSize: '0.9rem', fontWeight: 500, cursor: 'pointer' },
  pixBox: { background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '12px 16px', display: 'flex' as const, flexDirection: 'column' as const, gap: '4px' },
  pixLabel: { fontSize: '0.75rem', fontWeight: 600, color: '#15803d', textTransform: 'uppercase' as const, letterSpacing: '0.05em' },
  pixRow: { display: 'flex' as const, alignItems: 'center' as const, gap: '8px' },
  pixValue: { fontSize: '0.95rem', color: '#111827', flex: 1 },
  copyBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#16a34a', padding: '4px', display: 'flex' as const, alignItems: 'center' as const },
}
