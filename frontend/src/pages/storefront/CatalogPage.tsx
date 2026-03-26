import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ShoppingCart, Leaf, Phone, Mail, MapPin } from "lucide-react";
import { storefrontApi } from "../../api";
import type { Shop, Product } from "../../types";
import { ProductCard } from "../../components/ProductCard";
import { CartDrawer } from "../../components/CartDrawer";
import { useCart } from "../../contexts/CartContext";

const GREEN = "#16a34a";
const GREEN_DARK = "#15803d";
const GREEN_LIGHT = "#dcfce7";
const GREEN_MID = "#bbf7d0";
const WHITE_ICON = "rgba(255,255,255,0.6)";

export function CatalogPage() {
  const { shopSlug } = useParams<{ shopSlug: string }>();
  const [shop, setShop] = useState<Shop | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [cartOpen, setCartOpen] = useState(false);
  const { totalItems } = useCart();

  useEffect(() => {
    if (!shopSlug) return;
    loadShopAndProducts(shopSlug);
  }, [shopSlug]);

  async function loadShopAndProducts(slug: string) {
    try {
      const [shopData, productsData] = await Promise.all([
        storefrontApi.getShop(slug),
        storefrontApi.listProducts(slug),
      ]);
      setShop(shopData);
      setProducts(productsData);
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }

  const categories = [
    "Todos",
    ...Array.from(
      new Set(
        products
          .map((p) => p.category_name)
          .filter((c): c is string => c !== null)
      )
    ),
  ];

  const filtered =
    activeCategory === "Todos"
      ? products
      : products.filter((p) => p.category_name === activeCategory);

  function buildAddress(): string | null {
    if (!shop) return null;
    const parts = [
      shop.street && shop.number
        ? `${shop.street}, ${shop.number}`
        : shop.street,
      shop.neighborhood,
      shop.city && shop.state ? `${shop.city} - ${shop.state}` : shop.city,
      shop.zip_code ? `CEP ${shop.zip_code}` : null,
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(", ") : null;
  }

  if (loading) return <div style={styles.centered}>Carregando...</div>;
  if (notFound) return <div style={styles.centered}>Loja não encontrada.</div>;

  const address = buildAddress();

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
              <h1 style={styles.shopName}>{shop?.name}</h1>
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

        {/* Category filter */}
        <div style={styles.categoryBarWrapper}>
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
                shopPhone={shop?.phone ?? null}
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
              <Leaf size={18} color={WHITE_ICON} />
              <span style={styles.footerShopName}>{shop?.name}</span>
            </div>
          </div>

          <div style={styles.footerContacts}>
            <h4 style={styles.footerContactTitle}>Fale Conosco</h4>

            {address && (
              <div style={styles.contactItem}>
                <MapPin size={15} color={WHITE_ICON} style={{ flexShrink: 0, marginTop: "2px" }} />
                <span style={styles.contactText}>{address}</span>
              </div>
            )}

            {shop?.phone && (
              <div style={styles.contactItem}>
                <Phone size={15} color={WHITE_ICON} style={{ flexShrink: 0 }} />
                <a
                  href={`https://wa.me/55${shop.phone.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={styles.contactLink}
                >
                  {shop.phone}
                </a>
              </div>
            )}

            {shop?.email && (
              <div style={styles.contactItem}>
                <Mail size={15} color={WHITE_ICON} style={{ flexShrink: 0 }} />
                <a href={`mailto:${shop.email}`} style={styles.contactLink}>
                  {shop.email}
                </a>
              </div>
            )}
          </div>
        </div>

        <div style={styles.footerBottom}>
          <span style={styles.footerCopy}>
            © {new Date().getFullYear()} {shop?.name} · Todos os direitos reservados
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
  centered: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "50vh",
    color: "#6b7280",
  },

  /* Header */
  header: {
    background: GREEN_DARK,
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
  categoryBarWrapper: {
    background: GREEN,
    width: "100%",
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
    background: GREEN_DARK,
    marginTop: "auto",
  },
  footerInner: {
    maxWidth: "1100px",
    margin: "0 auto",
    padding: "40px 20px 28px",
    display: "flex",
    gap: "48px",
    flexWrap: "wrap",
    borderBottom: "1px solid rgba(255,255,255,0.12)",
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
    color: "#fff",
  },
  footerContacts: {
    flex: "1 1 260px",
  },
  footerContactTitle: {
    margin: "0 0 14px",
    fontSize: "0.8rem",
    fontWeight: 700,
    color: "rgba(255,255,255,0.5)",
    textTransform: "uppercase",
    letterSpacing: "0.8px",
  },
  contactItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: "8px",
    marginBottom: "10px",
  },
  contactText: {
    fontSize: "0.85rem",
    color: "rgba(255,255,255,0.75)",
    lineHeight: 1.5,
  },
  contactLink: {
    fontSize: "0.85rem",
    color: GREEN_LIGHT,
    textDecoration: "none",
    fontWeight: 500,
  },
  footerBottom: {
    textAlign: "center",
    padding: "14px 20px",
  },
  footerCopy: {
    fontSize: "0.78rem",
    color: "rgba(255,255,255,0.4)",
  },
};
