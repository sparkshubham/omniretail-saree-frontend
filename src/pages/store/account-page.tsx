import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Package, MapPin, LogOut } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useQuery } from '@tanstack/react-query';
import { storeApi } from '@/api/endpoints';
import { formatINR } from '@/lib/utils';

export function StoreAccountPage() {
  const { slug = '' } = useParams();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const orders = useQuery({
    queryKey: ['store-orders', slug],
    queryFn: async () => (await storeApi.orders(slug)).data.data,
  });
  const wishlist = useQuery({
    queryKey: ['store-wishlist', slug],
    queryFn: async () => (await storeApi.wishlist(slug)).data.data,
  });

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-serif text-3xl">Hello, {user?.firstName}</h1>
      <p className="mt-1 text-sm text-[#8a6f63]">{user?.email}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Link to={`/s/${slug}/orders`} className="rounded-3xl bg-white p-5">
          <Package className="h-5 w-5 text-[#9f1239]" />
          <div className="mt-3 font-medium">Orders</div>
          <div className="text-sm text-[#8a6f63]">{orders.data?.length ?? 0} purchases</div>
        </Link>
        <Link to={`/s/${slug}/wishlist`} className="rounded-3xl bg-white p-5">
          <Heart className="h-5 w-5 text-[#9f1239]" />
          <div className="mt-3 font-medium">Wishlist</div>
          <div className="text-sm text-[#8a6f63]">{wishlist.data?.length ?? 0} saved</div>
        </Link>
        <Link to={`/s/${slug}/checkout`} className="rounded-3xl bg-white p-5">
          <MapPin className="h-5 w-5 text-[#9f1239]" />
          <div className="mt-3 font-medium">Addresses</div>
          <div className="text-sm text-[#8a6f63]">Manage at checkout</div>
        </Link>
      </div>
      <div className="mt-10">
        <h2 className="font-serif text-2xl">Recent orders</h2>
        <div className="mt-4 space-y-3">
          {orders.data?.slice(0, 4).map((order) => (
            <Link key={order.id} to={`/s/${slug}/orders/${order.id}`} className="flex items-center justify-between rounded-2xl bg-white p-4">
              <div>
                <div className="font-medium">{order.orderNumber}</div>
                <div className="text-xs text-[#8a6f63]">
                  {order.status.replaceAll('_', ' ')} · {order.paymentStatus}
                </div>
              </div>
              <div>{formatINR(order.totalAmount)}</div>
            </Link>
          ))}
        </div>
      </div>
      <button
        className="mt-10 flex items-center gap-2 text-sm text-[#8a6f63]"
        onClick={async () => {
          await logout();
          navigate(`/s/${slug}`);
        }}
      >
        <LogOut className="h-4 w-4" /> Sign out
      </button>
    </main>
  );
}
