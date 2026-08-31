import { useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Heart, Search, ShoppingBag, UserRound } from 'lucide-react';
import { storeApi } from '@/api/endpoints';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

export function StoreLayout() {
  const { slug = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const boutique = useQuery({
    queryKey: ['store', slug],
    queryFn: async () => (await storeApi.boutique(slug)).data.data,
  });
  const isCustomer = Boolean(user?.isCustomer && user.tenant?.slug === slug);
  const cart = useQuery({
    queryKey: ['store-cart', slug],
    queryFn: async () => (await storeApi.cart(slug)).data.data,
    enabled: isCustomer,
  });
  const wishlist = useQuery({
    queryKey: ['store-wishlist', slug],
    queryFn: async () => (await storeApi.wishlist(slug)).data.data,
    enabled: isCustomer,
  });

  function onSearch(event: FormEvent) {
    event.preventDefault();
    navigate(`/s/${slug}/shop${q ? `?q=${encodeURIComponent(q)}` : ''}`);
  }

  return (
    <div className="min-h-screen bg-[#faf6f1] text-[#3b1f1a]">
      <header className="sticky top-0 z-20 border-b border-[#eadfd3] bg-[#faf6f1]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-4">
          <Link to={`/s/${slug}`} className="min-w-0">
            <div className="truncate font-serif text-xl">{boutique.data?.businessName ?? boutique.data?.name ?? 'Store'}</div>
          </Link>
          <form onSubmit={onSearch} className="hidden flex-1 md:block">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#b89b8c]" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search sarees, fabric, occasion"
                className="h-10 w-full rounded-full border border-[#eadfd3] bg-white pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-[#b8860b]/40"
              />
            </div>
          </form>
          <nav className="ml-auto flex items-center gap-2 text-sm">
            <NavLink to={`/s/${slug}/shop`} className={({ isActive }) => cn('rounded-full px-3 py-2', isActive && 'bg-white')}>
              Shop
            </NavLink>
            <Link to={isCustomer ? `/s/${slug}/wishlist` : `/s/${slug}/login`} className="relative rounded-full p-2 hover:bg-white">
              <Heart className="h-5 w-5" />
              {wishlist.data?.length ? (
                <span className="absolute right-0 top-0 rounded-full bg-[#9f1239] px-1.5 text-[10px] text-white">
                  {wishlist.data.length}
                </span>
              ) : null}
            </Link>
            <Link to={isCustomer ? `/s/${slug}/cart` : `/s/${slug}/login`} className="relative rounded-full p-2 hover:bg-white">
              <ShoppingBag className="h-5 w-5" />
              {cart.data?.itemCount ? (
                <span className="absolute right-0 top-0 rounded-full bg-[#9f1239] px-1.5 text-[10px] text-white">
                  {cart.data.itemCount}
                </span>
              ) : null}
            </Link>
            <Link
              to={isCustomer ? `/s/${slug}/account` : `/s/${slug}/login`}
              className="flex items-center gap-2 rounded-full px-3 py-2 hover:bg-white"
            >
              <UserRound className="h-5 w-5" />
              <span className="hidden sm:inline">{isCustomer ? user?.firstName : 'Account'}</span>
            </Link>
          </nav>
        </div>
      </header>
      <Outlet />
      <footer className="mt-16 border-t border-[#eadfd3] px-4 py-10 text-center text-xs text-[#8a6f63]">
        {boutique.data?.businessName ?? 'Store'} · Secure checkout · Easy returns · Pan-India shipping
      </footer>
    </div>
  );
}
