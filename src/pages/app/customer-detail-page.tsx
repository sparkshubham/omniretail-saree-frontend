import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { customersApi, ordersApi } from '@/api/endpoints';
import { Badge, Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDate, formatINR } from '@/lib/utils';
import { statusTone } from '@/pages/app/orders-page';

export function CustomerDetailPage() {
  const { id = '' } = useParams();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['customer', id],
    queryFn: async () => (await customersApi.get(id)).data.data,
    enabled: Boolean(id),
  });
  const orders = useQuery({
    queryKey: ['orders', 'customer', id],
    queryFn: async () => (await ordersApi.list({ customerId: id })).data.data,
    enabled: Boolean(id),
  });

  if (isLoading) return <p className="text-sm text-slate-500">Loading customer…</p>;
  if (isError || !data) return <p className="text-sm text-red-600">Customer not found.</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link to="/app/customers" className="text-sm text-blue-700">
            ← Customers
          </Link>
          <h1 className="mt-2 text-2xl font-semibold">{data.name}</h1>
          <p className="text-sm text-slate-500">
            {data.mobile} · {data.whatsappNumber ?? 'no WhatsApp'}
          </p>
        </div>
        <Link to={`/app/orders/new?customerId=${data.id}`}>
          <Button>New order</Button>
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-4">
          <div className="text-xs text-slate-500">Total orders</div>
          <div className="mt-1 text-lg font-semibold">{data.totalOrders}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-slate-500">Total purchase</div>
          <div className="mt-1 text-lg font-semibold">{formatINR(data.totalPurchase)}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-slate-500">Status</div>
          <div className="mt-1">
            <Badge tone={data.status === 'ACTIVE' ? 'green' : 'slate'}>{data.status}</Badge>
          </div>
        </Card>
      </div>
      <Card className="p-5">
        <h2 className="font-semibold">Addresses</h2>
        <div className="mt-3 space-y-3">
          {data.addresses.length === 0 ? <p className="text-sm text-slate-500">No addresses.</p> : null}
          {data.addresses.map((a) => (
            <div key={a.id} className="rounded-xl bg-slate-50 p-3 text-sm">
              <div className="font-medium">
                {a.label} {a.isDefault ? '· default' : ''}
              </div>
              <div className="text-slate-600">
                {a.line1}
                {a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} {a.pincode}
              </div>
            </div>
          ))}
        </div>
      </Card>
      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 font-semibold">Orders</div>
        {orders.data?.length === 0 ? <p className="px-5 py-4 text-sm text-slate-500">No orders yet.</p> : null}
        {orders.data && orders.data.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.data.map((row) => (
                <tr key={row.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <Link className="font-medium text-blue-700" to={`/app/orders/${row.id}`}>
                      {row.orderNumber}
                    </Link>
                    <div className="text-xs text-slate-500">{formatDate(row.createdAt)}</div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={statusTone(row.status)}>{row.status.replaceAll('_', ' ')}</Badge>
                  </td>
                  <td className="px-4 py-3">{formatINR(row.totalAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </Card>
    </div>
  );
}
