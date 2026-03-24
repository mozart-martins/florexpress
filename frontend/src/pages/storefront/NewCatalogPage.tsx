import { useState } from "react";
import { ShoppingCart, Leaf, Phone, Mail, MapPin } from "lucide-react";
import { products, categories, shop } from "../data/products";
import { ProductCard } from "../components/ProductCard";
import { CartDrawer } from "../components/CartDrawer";
import { useCart } from "../context/CartContext";

const GREEN = "#16a34a";
const GREEN_DARK = "#15803d";
const GREEN_LIGHT = "#dcfce7";
const GREEN_MID = "#bbf7d0";

export function CatalogPage() {
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [cartOpen, setCartOpen] = useState(false);
  const { totalItems } = useCart();

  const filtered =
    activeCategory === "Todos"
      ? products
      : products.filter((p) => p.category === activeCategory);

  return (
    <div style={styles.page}>
      {/* ── Header ── */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.brandRow}>
            <div style={styles.logoCircle}>
              <Leaf size={22} color="#fff" />
            </div>
            <div>
              <h1 style={styles.shopName}>{shop.name}</h1>
              <p style={styles.shopTagline}>{shop.description}</p>
            </div>
          </div>
          <button
            style={styles.cartBtn}
            onClick={() => setCartOpen(true)}
            aria-label="Abrir carrinho"
          >
            <ShoppingCart size={20} />
            {totalItems > 0 && (
              <span style={styles.cartBadge}>{totalItems}</span>
            )}
          </button>
        </div>

        {/* Hero strip */}
        <div style={styles.heroStrip}>
          <p style={styles.heroText}>
            🌿 Entrega no mesmo dia · Flores fresquinhas colhidas diariamente
          </p>
        </div>

        {/* Category filter */}
        <div style={styles.categoryBar}>
          {categories.map((cat) => (
            <button
              key={cat}
              style={{
                ...styles.catBtn,
                ...(activeCategory === cat ? styles.catBtnActive : {}),
              }}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      {/* ── Main ── */}
      <main style={styles.main}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>
            {activeCategory === "Todos" ? "Nossos Produtos" : activeCategory}
          </h2>
          <span style={styles.productCount}>
            {filtered.length} {filtered.length === 1 ? "item" : "itens"}
          </span>
        </div>

        {filtered.length === 0 ? (
          <p style={styles.empty}>Nenhum produto disponível no momento.</p>
        ) : (
          <div style={styles.grid}>
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={() => setCartOpen(true)}
              />
            ))}
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer style={styles.footer}>
        <div style={styles.footerInner}>
          <div style={styles.footerBrand}>
            <div style={styles.footerLogoRow}>
              <Leaf size={18} color={GREEN} />
              <span style={styles.footerShopName}>{shop.name}</span>
            </div>
            <p style={styles.footerTagline}>Flores que falam pelo coração.</p>
          </div>

          <div style={styles.footerContacts}>
            <h4 style={styles.footerContactTitle}>Fale Conosco</h4>

            <div style={styles.contactItem}>
              <MapPin size={15} color={GREEN} style={{ flexShrink: 0, marginTop: "2px" }} />
              <span style={styles.contactText}>{shop.address}</span>
            </div>

            <div style={styles.contactItem}>
              <Phone size={15} color={GREEN} style={{ flexShrink: 0 }} />
              <a
                href={`https://wa.me/55${shop.whatsapp.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                style={styles.contactLink}
              >
                {shop.whatsapp}
              </a>
            </div>

            <div style={styles.contactItem}>
              <Mail size={15} color={GREEN} style={{ flexShrink: 0 }} />
              <a href={`mailto:${shop.email}`} style={styles.contactLink}>
                {shop.email}
              </a>
            </div>
          </div>
        </div>

        <div style={styles.footerBottom}>
          <span style={styles.footerCopy}>
            © {new Date().getFullYear()} {shop.name} · Todos os direitos reservados
          </span>
        </div>
      </footer>

      {/* ── Cart Drawer ── */}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "#f9fafb",
    fontFamily: "'Inter', 'Segoe UI', sans-serif",
    display: "flex",
    flexDirection: "column",
  },

  /* Header */
  header: {
    background: GREEN,
    boxShadow: "0 2px 12px rgba(22,163,74,0.25)",
  },
  headerInner: {
    maxWidth: "1100px",
    margin: "0 auto",
    padding: "16px 20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  logoCircle: {
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    background: "rgba(255,255,255,0.2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "2px solid rgba(255,255,255,0.35)",
    flexShrink: 0,
  },
  shopName: {
    margin: 0,
    fontSize: "1.4rem",
    fontWeight: 700,
    color: "#fff",
    letterSpacing: "-0.3px",
  },
  shopTagline: {
    margin: 0,
    fontSize: "0.75rem",
    color: "rgba(255,255,255,0.8)",
    marginTop: "1px",
  },
  cartBtn: {
    background: "rgba(255,255,255,0.18)",
    border: "none",
    borderRadius: "10px",
    padding: "10px",
    cursor: "pointer",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    position: "relative",
    transition: "background 0.2s",
    flexShrink: 0,
  },
  cartBadge: {
    position: "absolute",
    top: "-5px",
    right: "-5px",
    background: "#ef4444",
    color: "#fff",
    borderRadius: "50%",
    width: "20px",
    height: "20px",
    fontSize: "11px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
  },
  heroStrip: {
    background: GREEN_DARK,
    textAlign: "center",
    padding: "7px 16px",
  },
  heroText: {
    margin: 0,
    fontSize: "0.8rem",
    color: "rgba(255,255,255,0.92)",
    letterSpacing: "0.2px",
  },
  categoryBar: {
    maxWidth: "1100px",
    margin: "0 auto",
    padding: "12px 20px",
    display: "flex",
    gap: "8px",
    flexWrap: "wrap" as const,
  },
  catBtn: {
    padding: "6px 18px",
    borderRadius: "999px",
    border: "1.5px solid rgba(255,255,255,0.45)",
    background: "transparent",
    color: "rgba(255,255,255,0.9)",
    fontSize: "0.82rem",
    fontWeight: 500,
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "all 0.2s",
    flexShrink: 0,
  },
  catBtnActive: {
    background: "#fff",
    color: GREEN,
    borderColor: "#fff",
    fontWeight: 700,
  },

  /* Main */
  main: {
    maxWidth: "1100px",
    margin: "0 auto",
    padding: "28px 20px",
    flex: 1,
    width: "100%",
    boxSizing: "border-box",
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "22px",
  },
  sectionTitle: {
    margin: 0,
    fontSize: "1.25rem",
    fontWeight: 700,
    color: "#111827",
  },
  productCount: {
    fontSize: "0.82rem",
    color: "#6b7280",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
    gap: "20px",
  },
  empty: {
    textAlign: "center",
    color: "#6b7280",
    marginTop: "40px",
  },

  /* Footer */
  footer: {
    background: "#fff",
    borderTop: `3px solid ${GREEN}`,
    marginTop: "auto",
  },
  footerInner: {
    maxWidth: "1100px",
    margin: "0 auto",
    padding: "36px 20px 24px",
    display: "flex",
    gap: "48px",
    flexWrap: "wrap",
  },
  footerBrand: {
    flex: "1 1 200px",
  },
  footerLogoRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "8px",
  },
  footerShopName: {
    fontSize: "1.1rem",
    fontWeight: 700,
    color: "#111827",
  },
  footerTagline: {
    margin: 0,
    fontSize: "0.85rem",
    color: "#6b7280",
    fontStyle: "italic",
  },
  footerContacts: {
    flex: "1 1 260px",
  },
  footerContactTitle: {
    margin: "0 0 14px",
    fontSize: "0.9rem",
    fontWeight: 700,
    color: "#111827",
    textTransform: "uppercase",
    letterSpacing: "0.6px",
  },
  contactItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: "8px",
    marginBottom: "10px",
  },
  contactText: {
    fontSize: "0.85rem",
    color: "#4b5563",
    lineHeight: 1.5,
  },
  contactLink: {
    fontSize: "0.85rem",
    color: GREEN,
    textDecoration: "none",
    fontWeight: 500,
  },
  footerBottom: {
    background: GREEN_LIGHT,
    borderTop: `1px solid ${GREEN_MID}`,
    textAlign: "center",
    padding: "12px 20px",
  },
  footerCopy: {
    fontSize: "0.78rem",
    color: "#374151",
  },
};
