import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { GuestRoute, ProtectedRoute, StoreAccountRoute, StoreGuestRoute } from '@/routes/guards';
import { SuperLayout } from '@/layouts/super-layout';
import { TenantLayout } from '@/layouts/tenant-layout';
import { StoreLayout } from '@/layouts/store-layout';
import { LoginPage } from '@/pages/login-page';
import { RegisterPage } from '@/pages/register-page';
import { SuperDashboardPage } from '@/pages/super/dashboard-page';
import { CompaniesPage } from '@/pages/super/companies-page';
import { CompanyDetailPage } from '@/pages/super/company-detail-page';
import { PlansPage } from '@/pages/super/plans-page';
import { SuperSettingsPage } from '@/pages/super/settings-page';
import { TenantDashboardPage } from '@/pages/app/dashboard-page';
import { StaffPage } from '@/pages/app/staff-page';
import { TenantSettingsPage } from '@/pages/app/settings-page';
import { ProductsPage } from '@/pages/app/products-page';
import { ProductFormPage } from '@/pages/app/product-form-page';
import { ProductDetailPage } from '@/pages/app/product-detail-page';
import { CategoriesPage } from '@/pages/app/categories-page';
import { WarehousesPage } from '@/pages/app/warehouses-page';
import { InventoryPage } from '@/pages/app/inventory-page';
import { CustomersPage } from '@/pages/app/customers-page';
import { CustomerDetailPage } from '@/pages/app/customer-detail-page';
import { OrdersPage } from '@/pages/app/orders-page';
import { OrderCreatePage } from '@/pages/app/order-create-page';
import { OrderDetailPage } from '@/pages/app/order-detail-page';
import { PurchasesPage } from '@/pages/app/purchases-page';
import { WhatsAppPage } from '@/pages/app/whatsapp-page';
import { MarketplacesPage } from '@/pages/app/marketplaces-page';
import { ShippingPage } from '@/pages/app/shipping-page';
import { ReportsPage } from '@/pages/app/reports-page';
import { StoreHomePage } from '@/pages/store/home-page';
import { StoreCatalogPage } from '@/pages/store/catalog-page';
import { StoreProductPage } from '@/pages/store/product-page';
import { StoreCartPage } from '@/pages/store/cart-page';
import { StoreWishlistPage } from '@/pages/store/wishlist-page';
import { StoreCheckoutPage } from '@/pages/store/checkout-page';
import { StoreLoginPage } from '@/pages/store/login-page';
import { StoreRegisterPage } from '@/pages/store/register-page';
import { StoreAccountPage } from '@/pages/store/account-page';
import { StoreOrdersPage } from '@/pages/store/orders-page';
import { StoreOrderDetailPage } from '@/pages/store/order-detail-page';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
        <Route element={<ProtectedRoute superAdmin />}>
          <Route element={<SuperLayout />}>
            <Route path="/super" element={<SuperDashboardPage />} />
            <Route path="/super/companies" element={<CompaniesPage />} />
            <Route path="/super/companies/:id" element={<CompanyDetailPage />} />
            <Route path="/super/plans" element={<PlansPage />} />
            <Route path="/super/settings" element={<SuperSettingsPage />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<TenantLayout />}>
            <Route path="/app" element={<TenantDashboardPage />} />
            <Route path="/app/products" element={<ProductsPage />} />
            <Route path="/app/products/new" element={<ProductFormPage />} />
            <Route path="/app/products/:id" element={<ProductDetailPage />} />
            <Route path="/app/products/:id/edit" element={<ProductFormPage />} />
            <Route path="/app/categories" element={<CategoriesPage />} />
            <Route path="/app/inventory" element={<InventoryPage />} />
            <Route path="/app/purchases" element={<PurchasesPage />} />
            <Route path="/app/warehouses" element={<WarehousesPage />} />
            <Route path="/app/customers" element={<CustomersPage />} />
            <Route path="/app/customers/:id" element={<CustomerDetailPage />} />
            <Route path="/app/orders" element={<OrdersPage />} />
            <Route path="/app/orders/new" element={<OrderCreatePage />} />
            <Route path="/app/orders/:id" element={<OrderDetailPage />} />
            <Route path="/app/whatsapp" element={<WhatsAppPage />} />
            <Route path="/app/marketplaces" element={<MarketplacesPage />} />
            <Route path="/app/shipping" element={<ShippingPage />} />
            <Route path="/app/reports" element={<ReportsPage />} />
            <Route path="/app/staff" element={<StaffPage />} />
            <Route path="/app/settings" element={<TenantSettingsPage />} />
          </Route>
        </Route>
        <Route path="/s/:slug" element={<StoreLayout />}>
          <Route index element={<StoreHomePage />} />
          <Route path="shop" element={<StoreCatalogPage />} />
          <Route path="product/:id" element={<StoreProductPage />} />
          <Route element={<StoreGuestRoute />}>
            <Route path="login" element={<StoreLoginPage />} />
            <Route path="register" element={<StoreRegisterPage />} />
          </Route>
          <Route element={<StoreAccountRoute />}>
            <Route path="cart" element={<StoreCartPage />} />
            <Route path="wishlist" element={<StoreWishlistPage />} />
            <Route path="checkout" element={<StoreCheckoutPage />} />
            <Route path="account" element={<StoreAccountPage />} />
            <Route path="orders" element={<StoreOrdersPage />} />
            <Route path="orders/:id" element={<StoreOrderDetailPage />} />
            <Route path="orders/:id/pay" element={<StoreOrderDetailPage />} />
          </Route>
          <Route path="*" element={<StoreHomePage />} />
        </Route>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
