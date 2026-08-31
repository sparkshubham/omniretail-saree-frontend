import { Navigate, Outlet, useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';

export function ProtectedRoute({ superAdmin }: { superAdmin?: boolean }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">Loading session…</div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (user.isCustomer) return <Navigate to={`/s/${user.tenant?.slug ?? 'ganpati'}`} replace />;
  if (superAdmin && !user.isSuperAdmin) return <Navigate to="/app" replace />;
  if (!superAdmin && user.isSuperAdmin) return <Navigate to="/super" replace />;
  return <Outlet />;
}

export function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">Loading session…</div>
    );
  }
  if (user?.isSuperAdmin) return <Navigate to="/super" replace />;
  if (user?.isCustomer) return <Navigate to={`/s/${user.tenant?.slug ?? 'ganpati'}`} replace />;
  if (user) return <Navigate to="/app" replace />;
  return <Outlet />;
}

export function StoreAccountRoute() {
  const { user, loading } = useAuth();
  const { slug } = useParams();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-rose-900/60">Loading your account…</div>
    );
  }
  if (!user?.isCustomer || user.tenant?.slug !== slug) {
    return <Navigate to={`/s/${slug}/login`} replace />;
  }
  return <Outlet />;
}

export function StoreGuestRoute() {
  const { user, loading } = useAuth();
  const { slug } = useParams();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-rose-900/60">Loading…</div>
    );
  }
  if (user?.isCustomer && user.tenant?.slug === slug) {
    return <Navigate to={`/s/${slug}/account`} replace />;
  }
  return <Outlet />;
}
