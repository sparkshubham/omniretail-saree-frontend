export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
  meta?: {
    total: number;
    page: number;
    limit: number;
    pageCount: number;
  };
}

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  tenantId: string | null;
  roles: string[];
  permissions: string[];
  isSuperAdmin: boolean;
  isCustomer?: boolean;
  customerId?: string | null;
  mobile?: string | null;
  customerName?: string;
  tenant?: {
    id: string;
    name: string;
    slug: string;
    status: string;
    logo: string | null;
  } | null;
  features?: string[];
  addresses?: StoreAddress[];
}

export interface AuthPayload {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
  user: AuthUser;
}

export interface Tenant {
  id: string;
  name: string;
  businessName: string;
  slug: string;
  email: string;
  mobile: string;
  address: string | null;
  gstNumber: string | null;
  status: 'TRIAL' | 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  trialStartDate: string | null;
  trialEndDate: string | null;
  createdAt: string;
  subscriptions?: Array<{
    id: string;
    status: string;
    plan: Plan;
  }>;
  features?: Array<{ featureKey: string; isEnabled: boolean }>;
  _count?: { users: number };
}

export interface Plan {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  priceMonthly: string | number;
  priceYearly: string | number | null;
  currency: string;
  featureKeys: string[];
  isActive: boolean;
  isCustom: boolean;
}

export interface StaffUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  mobile: string | null;
  status: string;
  roles: string[];
  lastLoginAt: string | null;
  createdAt: string;
}

export interface PlatformStats {
  totalCompanies: number;
  activeCompanies: number;
  inactiveCompanies: number;
  suspendedCompanies: number;
  trialCompanies: number;
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalPlatformSales: number;
  monthlyRecurringRevenue: number;
  activeSubscriptions: number;
  newCompaniesThisMonth: number;
  plans: number;
}

export interface TenantDashboard {
  todaySales: number;
  todayOrders: number;
  pendingOrders: number;
  lowStock: number;
  staffCount: number;
  productCount: number;
  customerCount: number;
  enabledFeatures: string[];
  salesByChannel: Record<string, number>;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  status: string;
  image: string | null;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  status: string;
}

export interface Warehouse {
  id: string;
  name: string;
  code: string;
  address: string | null;
  status: string;
  isDefault: boolean;
}

export interface ProductListItem {
  id: string;
  name: string;
  sku: string;
  status: string;
  sellingPrice: number;
  mrp: number;
  category: { id: string; name: string } | null;
  brand: { id: string; name: string } | null;
  image: string | null;
  variantCount: number;
  physicalStock: number;
  reservedStock: number;
  availableStock: number;
  attributes: Record<string, string>;
}

export interface ProductVariant {
  id: string;
  sku: string;
  color: string | null;
  size: string | null;
  sellingPrice: number;
  purchasePrice: number;
  mrp: number;
  minimumStockLevel: number;
  status: string;
  physicalStock: number;
  reservedStock: number;
  availableStock: number;
  balances: Array<{
    warehouseId: string;
    physicalQty: number;
    reservedQty: number;
    availableQty: number;
    warehouse: { id: string; name: string; code: string };
  }>;
}

export interface ProductDetail {
  id: string;
  name: string;
  productCode: string | null;
  sku: string;
  barcode: string | null;
  description: string | null;
  sellingPrice: number;
  purchasePrice: number;
  mrp: number;
  discount: number;
  gstRate: number;
  hsnCode: string | null;
  status: string;
  allowNegativeStock: boolean;
  attributes: Record<string, string>;
  categoryId: string | null;
  brandId: string | null;
  category: Category | null;
  brand: Brand | null;
  variants: ProductVariant[];
  media: Array<{ id: string; url: string; type: string; isPrimary: boolean }>;
}

export interface InventoryRow {
  variantId: string;
  productId: string;
  productName: string;
  sku: string;
  color: string | null;
  size: string | null;
  warehouseId: string;
  warehouseName: string | null;
  physicalStock: number;
  reservedStock: number;
  availableStock: number;
  minimumStockLevel: number;
  isLowStock: boolean;
}

export interface LedgerRow {
  id: string;
  transactionType: string;
  quantity: number;
  physicalDelta: number;
  reservedDelta: number;
  notes: string | null;
  createdAt: string;
  product: { name: string };
  variant: { sku: string; color: string | null; size: string | null };
  warehouse: { name: string; code: string };
}

export interface CustomerListItem {
  id: string;
  name: string;
  mobile: string;
  whatsappNumber: string | null;
  email: string | null;
  totalOrders: number;
  totalPurchase: number;
  lastOrderDate: string | null;
  status: string;
}

export interface CustomerDetail extends CustomerListItem {
  gender: string;
  dateOfBirth: string | null;
  notes: string | null;
  addresses: Array<{
    id: string;
    label: string;
    line1: string;
    line2: string | null;
    city: string;
    state: string;
    pincode: string;
    isDefault: boolean;
  }>;
}

export type OrderStatus =
  | 'NEW'
  | 'PENDING_PAYMENT'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'PACKING'
  | 'READY_TO_SHIP'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURN_REQUESTED'
  | 'RETURN_APPROVED'
  | 'RETURN_RECEIVED'
  | 'REFUNDED';

export type OrderSource = 'WHATSAPP' | 'AMAZON' | 'FLIPKART' | 'WEBSITE' | 'MANUAL';

export interface OrderListItem {
  id: string;
  orderNumber: string;
  source: OrderSource;
  status: OrderStatus;
  paymentStatus: string;
  paymentMethod: string;
  totalAmount: number;
  createdAt: string;
  customer: { id: string; name: string; mobile: string };
  warehouse: { id: string; name: string; code: string };
  _count: { items: number };
}

export interface OrderItem {
  id: string;
  sku: string;
  productName: string;
  variantLabel: string | null;
  quantity: number;
  unitPrice: number;
  discount: number;
  taxRate: number;
  tax: number;
  total: number;
}

export interface OrderPayment {
  id: string;
  provider: string;
  providerPaymentId: string | null;
  amount: number;
  status: string;
  method: string;
  createdAt: string;
}

export interface OrderDetail extends Omit<OrderListItem, '_count'> {
  stockState: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  shippingAmount: number;
  notes: string | null;
  shippingAddress: {
    name?: string | null;
    phone?: string | null;
    line1?: string;
    line2?: string | null;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;
  } | null;
  cancelledReason: string | null;
  items: OrderItem[];
  payments: OrderPayment[];
  nextStatuses: OrderStatus[];
  shipments?: Array<{
    id: string;
    awb: string;
    status: string;
    trackingUrl: string | null;
  }>;
  returns?: Array<{ id: string; reason: string; status: string }>;
}

export interface Supplier {
  id: string;
  name: string;
  mobile: string;
  email: string | null;
  gstNumber: string | null;
  address: string | null;
  status: string;
}

export interface PurchaseListItem {
  id: string;
  purchaseNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  supplier: { id: string; name: string; mobile: string };
  warehouse: { id: string; name: string; code: string };
  _count: { items: number };
}

export interface PurchaseDetail extends Omit<PurchaseListItem, '_count'> {
  notes: string | null;
  items: Array<{
    id: string;
    productName: string;
    sku: string;
    variantLabel: string | null;
    quantityOrdered: number;
    quantityReceived: number;
    unitCost: number;
  }>;
}

export interface StoreBoutique {
  id: string;
  name: string;
  businessName: string;
  slug: string;
  logo: string | null;
  categoryCount: number;
  productCount: number;
}

export interface StoreProduct {
  id: string;
  name: string;
  sku: string;
  description: string | null;
  sellingPrice: number;
  mrp: number;
  image: string | null;
  images?: string[];
  availableStock: number;
  category: { id: string; name: string; slug?: string } | null;
  variants: Array<{
    id: string;
    sku: string;
    color: string | null;
    size: string | null;
    sellingPrice: number;
    mrp: number;
    isDefault: boolean;
    availableStock: number;
  }>;
}

export interface StoreCart {
  id: string;
  itemCount: number;
  subtotal: number;
  items: Array<{
    id: string;
    variantId: string;
    productId: string;
    name: string;
    sku: string;
    color: string | null;
    size: string | null;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    image: string | null;
    availableStock: number;
  }>;
}

export interface StoreWishlistItem {
  id: string;
  variantId: string;
  productId: string;
  name: string;
  sku: string;
  color: string | null;
  size: string | null;
  sellingPrice: number;
  mrp: number;
  image: string | null;
  availableStock: number;
}

export interface StoreAddress {
  id: string;
  label: string;
  name: string | null;
  phone: string | null;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  country: string;
  isDefault: boolean;
}

export interface SalesReport {
  gmv: number;
  tax: number;
  orderCount: number;
  byChannel: Record<string, number>;
  byDay: Array<{ date: string; amount: number }>;
}

export interface InventoryReport {
  skuCount: number;
  lowStockCount: number;
  stockValue: number;
  lowStock: Array<{ sku: string; productName: string; available: number }>;
}
