import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Building2,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Settings,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

const links = [
  { to: '/super', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/super/companies', label: 'Companies', icon: Building2 },
  { to: '/super/plans', label: 'Plans', icon: CreditCard },
  { to: '/super/settings', label: 'Settings', icon: Settings },
];

export function SuperLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="flex w-64 flex-col border-r border-slate-800 bg-slate-950 text-slate-200">
        <div className="flex items-center gap-2 px-5 py-5">
          <Sparkles className="h-5 w-5 text-blue-400" />
          <div>
            <div className="text-sm font-semibold text-white">OmniRetail</div>
            <div className="text-xs text-slate-400">Super Admin</div>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm',
                  isActive ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-900',
                )
              }
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-800 p-4">
          <div className="mb-3 text-xs text-slate-400">
            {user?.firstName} {user?.lastName}
            <div className="truncate text-slate-500">{user?.email}</div>
          </div>
          <button
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-900"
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
