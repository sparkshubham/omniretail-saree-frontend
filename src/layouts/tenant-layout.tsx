import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Boxes,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Settings,
  ShoppingBag,
  Store,
  Tags,
  Truck,
  Users,
  UserRound,
  Warehouse,
  PackageSearch,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

const links = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/products', label: 'Products', icon: ShoppingBag },
  { to: '/app/categories', label: 'Categories', icon: Tags },
  { to: '/app/inventory', label: 'Inventory', icon: Boxes },
  { to: '/app/purchases', label: 'Purchases', icon: PackageSearch },
  { to: '/app/warehouses', label: 'Warehouses', icon: Warehouse },
  { to: '/app/customers', label: 'Customers', icon: UserRound },
  { to: '/app/orders', label: 'Orders', icon: ClipboardList },
  { to: '/app/whatsapp', label: 'WhatsApp', icon: MessageCircle, feature: 'ENABLE_WHATSAPP' },
  { to: '/app/marketplaces', label: 'Marketplaces', icon: Store, feature: 'ENABLE_AMAZON' },
  { to: '/app/shipping', label: 'Shipping', icon: Truck, feature: 'ENABLE_SHIPPING' },
  { to: '/app/reports', label: 'Reports', icon: BarChart3 },
  { to: '/app/staff', label: 'Staff', icon: Users },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

export function TenantLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const features = user?.features ?? [];
  const visible = links.filter((link) => {
    if (link.to === '/app/marketplaces') {
      return features.includes('ENABLE_AMAZON') || features.includes('ENABLE_FLIPKART');
    }
    if (!link.feature) return true;
    return features.includes(link.feature);
  });

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="flex w-64 flex-col border-r border-slate-200 bg-white">
        <div className="px-5 py-5">
          <div className="text-sm font-semibold text-slate-900">{user?.tenant?.name ?? 'Company'}</div>
          <div className="text-xs text-slate-500">{user?.tenant?.slug}.omni.local</div>
          {user?.tenant?.slug ? (
            <a
              className="mt-2 inline-block text-xs font-medium text-blue-600"
              href={`/s/${user.tenant.slug}`}
              target="_blank"
              rel="noreferrer"
            >
              Open customer store
            </a>
          ) : null}
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {visible.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm',
                  isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50',
                )
              }
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-100 p-4">
          <div className="mb-3 text-xs text-slate-500">
            {user?.firstName} {user?.lastName}
            <div>{user?.roles[0]?.replaceAll('_', ' ')}</div>
          </div>
          <button
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
            onClick={async () => {
              await logout();
              navigate('/login');
            }}
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto p-8">
        <Outlet />
      </main>
    </div>
  );
}
