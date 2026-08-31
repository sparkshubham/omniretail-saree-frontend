import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { storeApi } from '@/api/endpoints';
import { formatDate, formatINR } from '@/lib/utils';

export function StoreOrdersPage() {
  const { slug = '' } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ['store-orders', slug],
    queryFn: async () => (await storeApi.orders(slug)).data.data,
  });

  if (isLoading) return <p className="p-10 text-sm">Loading orders…</p>;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-serif text-3xl">Your orders</h1>
      <div className="mt-6 space-y-3">
        {data?.map((order) => (
          <Link key={order.id} to={`/s/${slug}/orders/${order.id}`} className="block rounded-2xl bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="font-medium">{order.orderNumber}</div>
              <div>{formatINR(order.totalAmount)}</div>
            </div>
            <div className="mt-1 text-xs text-[#8a6f63]">
              {formatDate(order.createdAt)} · {order.status.replaceAll('_', ' ')} · {order.paymentStatus}
            </div>
          </Link>
        ))}
        {!data?.length ? <p className="text-sm text-[#8a6f63]">No orders yet.</p> : null}
      </div>
    </main>
  );
}
