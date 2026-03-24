import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { CartProvider } from './contexts/CartContext'
import { ProtectedRoute } from './components/ProtectedRoute'

import { LoginPage } from './pages/dashboard/LoginPage'
import { SignupPage } from './pages/dashboard/SignupPage'
import { DashboardLayout } from './pages/dashboard/DashboardLayout'
import { OrdersPage } from './pages/dashboard/OrdersPage'
import { OrderDetailPage } from './pages/dashboard/OrderDetailPage'
import { ProductsPage } from './pages/dashboard/ProductsPage'
import { CategoriesPage } from './pages/dashboard/CategoriesPage'
import { SettingsPage } from './pages/dashboard/SettingsPage'

import { CatalogPage } from './pages/storefront/CatalogPage'
import { CheckoutPage } from './pages/storefront/CheckoutPage'
import { ConfirmationPage } from './pages/storefront/ConfirmationPage'

function StorefrontLayout() {
  return (
    <CartProvider>
      <Outlet />
    </CartProvider>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Storefront (public) — shares CartProvider across catalog and checkout */}
          <Route path="/:shopSlug" element={<StorefrontLayout />}>
            <Route index element={<CatalogPage />} />
            <Route path="finalizar" element={<CheckoutPage />} />
          </Route>
          <Route path="/:shopSlug/confirmacao/:orderNumber" element={<ConfirmationPage />} />

          {/* Auth */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/cadastro" element={<SignupPage />} />

          {/* Dashboard (protected) */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard/pedidos" replace />} />
            <Route path="pedidos" element={<OrdersPage />} />
            <Route path="pedidos/:orderId" element={<OrderDetailPage />} />
            <Route path="produtos" element={<ProductsPage />} />
            <Route path="categorias" element={<CategoriesPage />} />
            <Route path="configuracoes" element={<SettingsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
