import { ShoppingCart, MessageCircle, Info } from 'lucide-react'
import type { Product } from '../types'
import { useCart } from '../contexts/CartContext'
import { formatCurrency } from '../utils/format'

interface Props {
  product: Product
  shopPhone: string | null
  onAddToCart?: () => void
}

function buildWhatsAppUrl(phone: string, productName: string): string {
  const message = encodeURIComponent(`Olá! Tenho interesse neste produto: ${productName}`)
  return `https://wa.me/${phone}?text=${message}`
}

function resolveImageUrl(imagePath: string | null): string | undefined {
  return imagePath ? `/uploads/${imagePath}` : undefined
}

export function ProductCard({ product, shopPhone, onAddToCart }: Props) {
  const { addItem, items } = useCart()

  const cartItem = items.find((i) => i.product.id === product.id)
  const inCart = !!cartItem
  const cartQty = cartItem?.quantity ?? 0

  const isOutOfStock = product.stock === 0
  const isPriceOnConsultation = Number(product.price) === 0

  const imageUrl = resolveImageUrl(product.image_path)

  return (
    <div className="group relative bg-white rounded-2xl overflow-hidden flex flex-col shadow-[0_4px_24px_0_rgba(22,163,74,0.06),0_1.5px_6px_0_rgba(0,0,0,0.04)] hover:shadow-[0_12px_40px_0_rgba(22,163,74,0.12),0_4px_16px_0_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300 ease-out h-full">

      {/* Image Area */}
      <div className="relative overflow-hidden bg-[#ffffff] h-[280px] shrink-0">
        {imageUrl && (
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        )}

        {/* Left Badges */}
        {(product.category_name || isOutOfStock) && (
          <div className="absolute top-4 left-4 flex gap-2 z-10">
            {product.category_name && (
              <div className="bg-[#16a34a] text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
                {product.category_name}
              </div>
            )}
            {isOutOfStock && (
              <div className="bg-gray-900/80 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
                Sem estoque
              </div>
            )}
          </div>
        )}

        {/* Cart Badge */}
        {inCart && !isOutOfStock && (
          <div className="absolute top-4 right-4 bg-[#16a34a] text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 z-10 shadow-lg">
            <ShoppingCart className="w-3.5 h-3.5" />
            {cartQty}
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      {/* Body Area */}
      <div className="flex flex-col flex-1 p-6 gap-3">
        <h3 className="font-display text-xl font-bold text-[#111827] leading-snug m-0">
          {product.name}
        </h3>

        {product.description && (
          <p className="text-[#6b7280] text-sm leading-relaxed m-0 line-clamp-2 flex-1">
            {product.description}
          </p>
        )}

        <div className="h-px bg-[#e5e7eb] my-2" />

        {/* Footer / Actions Area */}
        {isPriceOnConsultation ? (
          <div className="flex flex-col gap-3 mt-auto">
            <span className="text-sm text-[#6b7280] italic font-medium flex items-center gap-1.5">
              <Info className="w-4 h-4" />
              Preço sob consulta
            </span>
            {shopPhone && (
              <a
                href={buildWhatsAppUrl(shopPhone, product.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 text-white text-sm font-semibold py-3 px-4 rounded-xl transition-all duration-200 bg-[#25d366] hover:bg-[#20bd5a] shadow-lg hover:shadow-xl hover:-translate-y-0.5"
              >
                <MessageCircle className="w-4 h-4" />
                Consultar preço no WhatsApp
              </a>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3 mt-auto">
            <div className="flex items-baseline gap-1">
              <span className="font-bold text-[#16a34a] text-2xl tracking-tight">
                {formatCurrency(product.price)}
              </span>
            </div>

            <button
              onClick={() => { addItem(product); onAddToCart?.() }}
              disabled={isOutOfStock}
              className={[
                'flex items-center justify-center gap-2 text-sm font-semibold py-3 px-4 rounded-xl transition-all duration-300',
                isOutOfStock
                  ? 'bg-[#f3f4f6] text-[#6b7280] cursor-not-allowed'
                  : 'bg-[#16a34a] text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 hover:bg-[#15803d]',
              ].join(' ')}
            >
              <ShoppingCart className="w-4 h-4" />
              {isOutOfStock
                ? 'Sem estoque'
                : inCart
                  ? 'Adicionar mais (+)'
                  : 'Adicionar ao carrinho'}
            </button>

            {shopPhone && !isOutOfStock && (
              <a
                href={buildWhatsAppUrl(shopPhone, product.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 text-sm font-semibold py-3 px-4 rounded-xl border-2 border-[#16a34a]/20 bg-[#16a34a]/5 text-[#16a34a] transition-all duration-200 hover:bg-[#16a34a]/10 hover:border-[#16a34a]/30"
              >
                <MessageCircle className="w-4 h-4" />
                Consultar no WhatsApp
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
