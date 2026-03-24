import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import { formatCurrency } from "../utils/format";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

const GREEN = "#16a34a";
const GREEN_LIGHT = "#dcfce7";

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { items, removeItem, updateQuantity, totalItems, totalAmount } = useCart();
  const navigate = useNavigate();
  const { shopSlug } = useParams<{ shopSlug: string }>();

  function handleCheckout() {
    onClose();
    navigate(`/${shopSlug}/finalizar`);
  }

  return (
    <>
      {/* Overlay */}
      {open && (
        <div
          onClick={onClose}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            zIndex: 100,
            animation: "fadeIn 0.2s ease",
          }}
        />
      )}

      {/* Drawer */}
      <div
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          height: "100%",
          width: "min(420px, 100vw)",
          background: "#fff",
          boxShadow: "-4px 0 32px rgba(0,0,0,0.12)",
          zIndex: 101,
          display: "flex",
          flexDirection: "column",
          transform: open ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.3s cubic-bezier(0.4,0,0.2,1)",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "20px 20px 16px",
            borderBottom: "1px solid #f3f4f6",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <ShoppingBag size={20} color={GREEN} />
            <span style={{ fontWeight: 700, fontSize: "1.05rem", color: "#111827" }}>
              Meu Carrinho
            </span>
            {totalItems > 0 && (
              <span
                style={{
                  background: GREEN,
                  color: "#fff",
                  borderRadius: "999px",
                  padding: "2px 8px",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                }}
              >
                {totalItems}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            style={{
              background: "#f9fafb",
              border: "none",
              borderRadius: "8px",
              width: "32px",
              height: "32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "#6b7280",
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px" }}>
          {items.length === 0 ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                gap: "12px",
                color: "#9ca3af",
              }}
            >
              <span style={{ fontSize: "3.5rem" }}>🌸</span>
              <p style={{ margin: 0, fontWeight: 500 }}>Seu carrinho está vazio</p>
              <p style={{ margin: 0, fontSize: "0.85rem" }}>
                Adicione flores para começar!
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {items.map((item) => (
                <div
                  key={item.product.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    background: "#f9fafb",
                    borderRadius: "12px",
                    padding: "12px",
                  }}
                >
                  {item.product.image_path ? (
                    <img
                      src={`/uploads/${item.product.image_path}`}
                      alt={item.product.name}
                      style={{
                        width: "52px",
                        height: "52px",
                        borderRadius: "10px",
                        objectFit: "cover",
                        flexShrink: 0,
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "52px",
                        height: "52px",
                        borderRadius: "10px",
                        background: GREEN_LIGHT,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1.8rem",
                        flexShrink: 0,
                      }}
                    >
                      🌸
                    </div>
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      style={{
                        margin: "0 0 4px",
                        fontSize: "0.88rem",
                        fontWeight: 600,
                        color: "#111827",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {item.product.name}
                    </p>
                    <p style={{ margin: 0, fontSize: "0.85rem", color: GREEN, fontWeight: 700 }}>
                      {formatCurrency(item.product.price * item.quantity)}
                    </p>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      style={qtyBtnStyle}
                    >
                      <Minus size={12} />
                    </button>
                    <span style={{ minWidth: "20px", textAlign: "center", fontSize: "0.88rem", fontWeight: 600 }}>
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stock}
                      style={qtyBtnStyle}
                    >
                      <Plus size={12} />
                    </button>
                    <button
                      onClick={() => removeItem(item.product.id)}
                      style={{ ...qtyBtnStyle, color: "#ef4444", marginLeft: "2px" }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div
            style={{
              padding: "16px 20px 24px",
              borderTop: "1px solid #f3f4f6",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "16px",
              }}
            >
              <span style={{ fontWeight: 600, color: "#374151" }}>Total</span>
              <span style={{ fontWeight: 800, fontSize: "1.1rem", color: GREEN }}>
                {formatCurrency(totalAmount)}
              </span>
            </div>
            <button
              onClick={handleCheckout}
              style={{
                width: "100%",
                background: GREEN,
                color: "#fff",
                border: "none",
                borderRadius: "10px",
                padding: "14px",
                fontSize: "0.95rem",
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
              }}
            >
              Finalizar pedido ({totalItems} {totalItems === 1 ? "item" : "itens"})
            </button>
          </div>
        )}
      </div>
    </>
  );
}

const qtyBtnStyle: React.CSSProperties = {
  width: "26px",
  height: "26px",
  border: "1px solid #e5e7eb",
  borderRadius: "6px",
  background: "#fff",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
  color: "#374151",
  padding: 0,
};
