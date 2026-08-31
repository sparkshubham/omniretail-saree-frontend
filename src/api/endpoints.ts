import { api } from './client';
import type {
  ApiSuccess,
  AuthPayload,
  AuthUser,
  Brand,
  Category,
  CustomerDetail,
  CustomerListItem,
  InventoryRow,
  LedgerRow,
  OrderDetail,
  OrderListItem,
  Plan,
  PlatformStats,
  ProductDetail,
  ProductListItem,
  StaffUser,
  Tenant,
  TenantDashboard,
  Warehouse,
  Supplier,
  PurchaseListItem,
  PurchaseDetail,
  StoreBoutique,
  StoreProduct,
  StoreCart,
  StoreWishlistItem,
  StoreAddress,
  SalesReport,
  InventoryReport,
} from '@/types/api';

export const authApi = {
  login: (body: { email: string; password: string; tenantSlug?: string }) =>
    api.post<ApiSuccess<AuthPayload>>('/auth/login', body),
  register: (body: {
    companyName: string;
    slug: string;
    email: string;
    mobile: string;
    firstName: string;
    lastName: string;
    password: string;
  }) => api.post<ApiSuccess<AuthPayload>>('/auth/register', body),
  me: () => api.get<ApiSuccess<AuthUser>>('/auth/me'),
  logout: (refreshToken?: string) => api.post('/auth/logout', { refreshToken }),
};

export const platformApi = {
  stats: () => api.get<ApiSuccess<PlatformStats>>('/platform/stats'),
};

export const tenantsApi = {
  list: (params?: { search?: string; status?: string; page?: number }) =>
    api.get<ApiSuccess<Tenant[]>>('/tenants', { params }),
  get: (id: string) => api.get<ApiSuccess<Tenant>>(`/tenants/${id}`),
  create: (body: Record<string, unknown>) => api.post<ApiSuccess<Tenant>>('/tenants', body),
  update: (id: string, body: Record<string, unknown>) => api.patch<ApiSuccess<Tenant>>(`/tenants/${id}`, body),
  activate: (id: string) => api.post<ApiSuccess<Tenant>>(`/tenants/${id}/activate`),
  suspend: (id: string) => api.post<ApiSuccess<Tenant>>(`/tenants/${id}/suspend`),
  remove: (id: string) => api.delete(`/tenants/${id}`),
  assignPlan: (id: string, planId: string) =>
    api.post<ApiSuccess<Tenant>>(`/tenants/${id}/subscription`, { planId }),
  features: (id: string) => api.get<ApiSuccess<Array<{ featureKey: string; isEnabled: boolean }>>>(`/tenants/${id}/features`),
  updateFeatures: (id: string, features: Array<{ featureKey: string; isEnabled: boolean }>) =>
    api.patch(`/tenants/${id}/features`, { features }),
};

export const plansApi = {
  list: (includeInactive = true) =>
    api.get<ApiSuccess<Plan[]>>('/plans', { params: { includeInactive } }),
  create: (body: Record<string, unknown>) => api.post<ApiSuccess<Plan>>('/plans', body),
  update: (id: string, body: Record<string, unknown>) => api.patch<ApiSuccess<Plan>>(`/plans/${id}`, body),
};

export const usersApi = {
  list: () => api.get<ApiSuccess<StaffUser[]>>('/users'),
  roles: () => api.get<ApiSuccess<Array<{ id: string; name: string; slug: string }>>>('/users/roles'),
  create: (body: Record<string, unknown>) => api.post<ApiSuccess<StaffUser>>('/users', body),
  update: (id: string, body: Record<string, unknown>) => api.patch(`/users/${id}`, body),
};

export const tenantAppApi = {
  dashboard: () => api.get<ApiSuccess<TenantDashboard>>('/dashboard'),
  company: () => api.get<ApiSuccess<Tenant>>('/settings/company'),
  updateCompany: (body: Record<string, unknown>) => api.patch<ApiSuccess<Tenant>>('/settings/company', body),
};

export const catalogApi = {
  categories: (tree = false) => api.get<ApiSuccess<Category[]>>('/categories', { params: { tree } }),
  createCategory: (body: Record<string, unknown>) => api.post<ApiSuccess<Category>>('/categories', body),
  updateCategory: (id: string, body: Record<string, unknown>) => api.patch<ApiSuccess<Category>>(`/categories/${id}`, body),
  brands: () => api.get<ApiSuccess<Brand[]>>('/brands'),
  createBrand: (body: Record<string, unknown>) => api.post<ApiSuccess<Brand>>('/brands', body),
  products: (params?: { search?: string; categoryId?: string; page?: number }) =>
    api.get<ApiSuccess<ProductListItem[]>>('/products', { params }),
  product: (id: string) => api.get<ApiSuccess<ProductDetail>>(`/products/${id}`),
  createProduct: (body: Record<string, unknown>) => api.post<ApiSuccess<ProductDetail>>('/products', body),
  updateProduct: (id: string, body: Record<string, unknown>) => api.patch<ApiSuccess<ProductDetail>>(`/products/${id}`, body),
  deleteProduct: (id: string) => api.delete(`/products/${id}`),
  addVariant: (id: string, body: Record<string, unknown>) => api.post(`/products/${id}/variants`, body),
  addMedia: (id: string, body: Record<string, unknown>) => api.post(`/products/${id}/media`, body),
};

export const warehousesApi = {
  list: () => api.get<ApiSuccess<Warehouse[]>>('/warehouses'),
  create: (body: Record<string, unknown>) => api.post<ApiSuccess<Warehouse>>('/warehouses', body),
  update: (id: string, body: Record<string, unknown>) => api.patch<ApiSuccess<Warehouse>>(`/warehouses/${id}`, body),
};

export const inventoryApi = {
  list: (params?: { warehouseId?: string; search?: string; lowStock?: boolean }) =>
    api.get<ApiSuccess<InventoryRow[]>>('/inventory', { params }),
  ledger: (params?: { variantId?: string; warehouseId?: string }) =>
    api.get<ApiSuccess<LedgerRow[]>>('/inventory/ledger', { params }),
  opening: (body: Record<string, unknown>) => api.post('/inventory/opening', body),
  adjustment: (body: Record<string, unknown>) => api.post('/inventory/adjustment', body),
  transfer: (body: Record<string, unknown>) => api.post('/inventory/transfer', body),
};

export const customersApi = {
  list: (params?: { search?: string }) => api.get<ApiSuccess<CustomerListItem[]>>('/customers', { params }),
  get: (id: string) => api.get<ApiSuccess<CustomerDetail>>(`/customers/${id}`),
  create: (body: Record<string, unknown>) => api.post<ApiSuccess<CustomerDetail>>('/customers', body),
  update: (id: string, body: Record<string, unknown>) => api.patch(`/customers/${id}`, body),
  addAddress: (id: string, body: Record<string, unknown>) => api.post(`/customers/${id}/addresses`, body),
};

export const ordersApi = {
  list: (params?: { search?: string; status?: string; source?: string; customerId?: string; page?: number }) =>
    api.get<ApiSuccess<OrderListItem[]>>('/orders', { params }),
  get: (id: string) => api.get<ApiSuccess<OrderDetail>>(`/orders/${id}`),
  create: (body: Record<string, unknown>) => api.post<ApiSuccess<OrderDetail>>('/orders', body),
  updateStatus: (id: string, body: { status: string; reason?: string }) =>
    api.patch<ApiSuccess<OrderDetail>>(`/orders/${id}/status`, body),
  pay: (id: string, body?: Record<string, unknown>) => api.post<ApiSuccess<OrderDetail>>(`/orders/${id}/pay`, body ?? {}),
  checkout: (id: string) =>
    api.post<ApiSuccess<{ providerPaymentId: string; checkoutUrl?: string | null; provider: string }>>(
      `/orders/${id}/payments`,
    ),
  verify: (id: string, providerPaymentId: string) =>
    api.post<ApiSuccess<OrderDetail>>(`/orders/${id}/payments/verify`, { providerPaymentId }),
};

export const purchasesApi = {
  suppliers: (search?: string) => api.get<ApiSuccess<Supplier[]>>('/suppliers', { params: { search } }),
  createSupplier: (body: Record<string, unknown>) => api.post<ApiSuccess<Supplier>>('/suppliers', body),
  list: (params?: { status?: string }) => api.get<ApiSuccess<PurchaseListItem[]>>('/purchases', { params }),
  get: (id: string) => api.get<ApiSuccess<PurchaseDetail>>(`/purchases/${id}`),
  create: (body: Record<string, unknown>) => api.post<ApiSuccess<PurchaseDetail>>('/purchases', body),
  send: (id: string) => api.post<ApiSuccess<PurchaseDetail>>(`/purchases/${id}/send`),
  receive: (id: string, items: Array<{ itemId: string; quantity: number }>) =>
    api.post<ApiSuccess<PurchaseDetail>>(`/purchases/${id}/receive`, { items }),
  cancel: (id: string) => api.post<ApiSuccess<PurchaseDetail>>(`/purchases/${id}/cancel`),
};

export const whatsappApi = {
  status: () =>
    api.get<ApiSuccess<{ phoneNumber: string | null; status: string; connected: boolean }>>('/whatsapp/status'),
  connect: (body: Record<string, unknown>) => api.post('/whatsapp/connect', body),
  threads: () =>
    api.get<ApiSuccess<Array<{ id: string; phone: string; lastMessage: string | null; lastMessageAt: string }>>>(
      '/whatsapp/threads',
    ),
  thread: (id: string) =>
    api.get<ApiSuccess<{ id: string; phone: string; messages: Array<{ id: string; direction: string; body: string; createdAt: string }> }>>(
      `/whatsapp/threads/${id}`,
    ),
  send: (id: string, body: string) => api.post(`/whatsapp/threads/${id}/messages`, { body }),
  simulate: (body: Record<string, unknown>) => api.post('/whatsapp/simulate', body),
  createOrder: (id: string, items: Array<{ variantId: string; quantity: number }>) =>
    api.post(`/whatsapp/threads/${id}/orders`, { items }),
};

export const marketplaceApi = {
  list: () =>
    api.get<ApiSuccess<Array<{ id: string; platform: string; sellerId: string | null; status: string; listingCount: number; orderCount: number }>>>(
      '/marketplaces',
    ),
  connect: (platform: 'amazon' | 'flipkart', body: Record<string, unknown>) =>
    api.post(`/marketplaces/${platform}/connect`, body),
  listings: (platform: string) =>
    api.get<ApiSuccess<Array<{ id: string; externalSku: string; sku: string; productName: string; variantId: string }>>>(
      `/marketplaces/${platform}/listings`,
    ),
  mapListing: (platform: string, body: { variantId: string; externalSku: string }) =>
    api.post(`/marketplaces/${platform}/listings`, body),
  importOrder: (platform: 'amazon' | 'flipkart', body: Record<string, unknown>) =>
    api.post(`/marketplaces/${platform}/import`, body),
};

export const shippingApi = {
  shipments: () =>
    api.get<ApiSuccess<Array<{ id: string; awb: string; status: string; order: { orderNumber: string; status: string } }>>>(
      '/shipments',
    ),
  create: (orderId: string) => api.post('/shipments', { orderId }),
  transit: (id: string) => api.post(`/shipments/${id}/transit`),
  deliver: (id: string) => api.post(`/shipments/${id}/deliver`),
  returns: () =>
    api.get<
      ApiSuccess<
        Array<{
          id: string;
          reason: string;
          status: string;
          restock: boolean;
          order: { orderNumber: string; totalAmount: number };
          customer: { name: string; mobile: string };
        }>
      >
    >('/returns'),
  approve: (id: string) => api.post(`/returns/${id}/approve`, {}),
  reject: (id: string) => api.post(`/returns/${id}/reject`),
  receive: (id: string, restock = true) => api.post(`/returns/${id}/receive`, { restock }),
  refund: (id: string) => api.post(`/returns/${id}/refund`),
};

export const reportsApi = {
  sales: () => api.get<ApiSuccess<SalesReport>>('/reports/sales'),
  inventory: () => api.get<ApiSuccess<InventoryReport>>('/reports/inventory'),
  products: () =>
    api.get<ApiSuccess<Array<{ productId: string; productName: string; quantity: number; sales: number }>>>(
      '/reports/products',
    ),
  customers: () =>
    api.get<ApiSuccess<Array<{ id: string; name: string; mobile: string; totalOrders: number; totalPurchase: number }>>>(
      '/reports/customers',
    ),
  gst: () => api.get<ApiSuccess<{ taxableSales: number; gstCollected: number; invoiceCount: number }>>('/reports/gst'),
};

export const storeApi = {
  boutique: (slug: string) => api.get<ApiSuccess<StoreBoutique>>(`/store/${slug}`),
  categories: (slug: string) => api.get<ApiSuccess<Category[]>>(`/store/${slug}/categories`),
  products: (slug: string, params?: { search?: string; categoryId?: string; page?: number }) =>
    api.get<ApiSuccess<StoreProduct[]>>(`/store/${slug}/products`, { params }),
  product: (slug: string, id: string) => api.get<ApiSuccess<StoreProduct>>(`/store/${slug}/products/${id}`),
  register: (slug: string, body: Record<string, unknown>) =>
    api.post<ApiSuccess<AuthPayload>>(`/store/${slug}/auth/register`, body),
  login: (slug: string, body: { email: string; password: string }) =>
    api.post<ApiSuccess<AuthPayload>>(`/store/${slug}/auth/login`, body),
  me: (slug: string) => api.get<ApiSuccess<AuthUser>>(`/store/${slug}/me`),
  cart: (slug: string) => api.get<ApiSuccess<StoreCart>>(`/store/${slug}/cart`),
  addCart: (slug: string, body: { variantId: string; quantity: number }) =>
    api.post<ApiSuccess<StoreCart>>(`/store/${slug}/cart`, body),
  updateCart: (slug: string, itemId: string, quantity: number) =>
    api.patch<ApiSuccess<StoreCart>>(`/store/${slug}/cart/${itemId}`, { quantity }),
  removeCart: (slug: string, itemId: string) => api.delete<ApiSuccess<StoreCart>>(`/store/${slug}/cart/${itemId}`),
  wishlist: (slug: string) => api.get<ApiSuccess<StoreWishlistItem[]>>(`/store/${slug}/wishlist`),
  addWishlist: (slug: string, variantId: string) =>
    api.post<ApiSuccess<StoreWishlistItem[]>>(`/store/${slug}/wishlist`, { variantId, quantity: 1 }),
  removeWishlist: (slug: string, variantId: string) =>
    api.delete<ApiSuccess<StoreWishlistItem[]>>(`/store/${slug}/wishlist/${variantId}`),
  addresses: (slug: string) => api.get<ApiSuccess<StoreAddress[]>>(`/store/${slug}/addresses`),
  addAddress: (slug: string, body: Record<string, unknown>) =>
    api.post<ApiSuccess<StoreAddress>>(`/store/${slug}/addresses`, body),
  checkout: (slug: string, body: Record<string, unknown>) =>
    api.post<ApiSuccess<OrderDetail>>(`/store/${slug}/checkout`, body),
  orders: (slug: string) => api.get<ApiSuccess<OrderListItem[]>>(`/store/${slug}/orders`),
  order: (slug: string, id: string) => api.get<ApiSuccess<OrderDetail>>(`/store/${slug}/orders/${id}`),
  pay: (slug: string, id: string) =>
    api.post<ApiSuccess<{ providerPaymentId: string; checkoutUrl?: string | null }>>(`/store/${slug}/orders/${id}/pay`),
  verify: (slug: string, id: string, providerPaymentId: string) =>
    api.post<ApiSuccess<OrderDetail>>(`/store/${slug}/orders/${id}/verify`, { providerPaymentId }),
  requestReturn: (slug: string, id: string, reason: string) =>
    api.post(`/store/${slug}/orders/${id}/returns`, { reason }),
  track: (slug: string, awb: string) =>
    api.get<ApiSuccess<{ awb: string; status: string; orderNumber: string; events: Array<{ status: string; note: string }> }>>(
      `/store/${slug}/track/${awb}`,
    ),
};

