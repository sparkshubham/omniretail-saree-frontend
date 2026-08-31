import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ordersApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { Badge, Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDate, formatINR } from '@/lib/utils';
import { statusTone } from '@/pages/app/orders-page';
import { useState } from 'react';
import type { OrderStatus } from '@/types/api';

export function OrderDetailPage() {
  const { id = '' } = useParams();
  const queryClient = useQueryClient();
  const [reason, setReason] = useState('');
  const { data, isLoading, isError } = useQuery({
    queryKey: ['order', id],
    queryFn: async () => (await ordersApi.get(id)).data.data,
    enabled: Boolean(id),
  });

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ['order', id] });
    await queryClient.invalidateQueries({ queryKey: ['orders'] });
    await queryClient.invalidateQueries({ queryKey: ['inventory'] });
    await queryClient.invalidateQueries({ queryKey: ['tenant-dashboard'] });
    await queryClient.invalidateQueries({ queryKey: ['customers'] });
  };

  const statusMut = useMutation({
    mutationFn: (status: OrderStatus) =>
      ordersApi.updateStatus(id, { status, reason: status === 'CANCELLED' ? reason : undefined }),
    onSuccess: async () => {
      toast.success('Order updated');
      await invalidate();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
  const pay = useMutation({
    mutationFn: () => ordersApi.pay(id, { method: data?.paymentMethod }),
    onSuccess: async () => {
      toast.success('Payment collected');
      await invalidate();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
  const mockPay = useMutation({
    mutationFn: async () => {
      const session = await ordersApi.checkout(id);
      return ordersApi.verify(id, session.data.data.providerPaymentId);
    },
    onSuccess: async () => {
      toast.success('Mock payment verified');
      await invalidate();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  if (isLoading) return <p className="text-sm text-slate-500">Loading order…</p>;
  if (isError || !data) return <p className="text-sm text-red-600">Order not found.</p>;

  const unpaid = data.paymentStatus !== 'PAID';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link to="/app/orders" className="text-sm text-blue-700">
            ← Orders
          </Link>
          <h1 className="mt-2 text-2xl font-semibold">{data.orderNumber}</h1>
          <p className="text-sm text-slate-500">
            {data.source} · {formatDate(data.createdAt)} · stock {data.stockState}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone={statusTone(data.status)}>{data.status.replaceAll('_', ' ')}</Badge>
          <Badge tone={statusTone(data.paymentStatus)}>{data.paymentStatus}</Badge>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="p-4">
          <div className="text-xs text-slate-500">Total</div>
          <div className="mt-1 text-lg font-semibold">{formatINR(data.totalAmount)}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-slate-500">Customer</div>
          <Link className="mt-1 block font-semibold text-blue-700" to={`/app/customers/${data.customer.id}`}>
            {data.customer.name}
          </Link>
          <div className="text-xs text-slate-500">{data.customer.mobile}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-slate-500">Warehouse</div>
          <div className="mt-1 font-semibold">{data.warehouse.name}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-slate-500">Payment method</div>
          <div className="mt-1 font-semibold">{data.paymentMethod}</div>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="font-semibold">Fulfillment</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {data.nextStatuses.map((status) =>
            status === 'CANCELLED' ? (
              <div key={status} className="flex flex-wrap items-center gap-2">
                <input
                  className="h-10 rounded-lg border border-slate-200 px-3 text-sm"
                  placeholder="Cancel reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
                <Button variant="danger" size="sm" onClick={() => statusMut.mutate(status)}>
                  Cancel order
                </Button>
              </div>
            ) : (
              <Button key={status} variant="outline" size="sm" onClick={() => statusMut.mutate(status)}>
                Mark {status.replaceAll('_', ' ').toLowerCase()}
              </Button>
            ),
          )}
          {unpaid ? (
            <>
              <Button size="sm" onClick={() => pay.mutate()}>
                Collect cash / UPI
              </Button>
              <Button variant="outline" size="sm" onClick={() => mockPay.mutate()}>
                Mock checkout
              </Button>
            </>
          ) : null}
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 font-semibold">Items</div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Qty</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Tax</th>
              <th className="px-4 py-3 font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((item) => (
              <tr key={item.id} className="border-t border-slate-100">
                <td className="px-4 py-3">
                  {item.productName}
                  <div className="text-xs text-slate-500">
                    {item.sku}
                    {item.variantLabel ? ` · ${item.variantLabel}` : ''}
                  </div>
                </td>
                <td className="px-4 py-3">{item.quantity}</td>
                <td className="px-4 py-3">{formatINR(item.unitPrice)}</td>
                <td className="px-4 py-3">
                  {formatINR(item.tax)} ({item.taxRate}%)
                </td>
                <td className="px-4 py-3">{formatINR(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="space-y-1 border-t border-slate-100 px-5 py-4 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatINR(data.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax</span>
            <span>{formatINR(data.taxAmount)}</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>{formatINR(data.shippingAmount)}</span>
          </div>
          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span>{formatINR(data.totalAmount)}</span>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-semibold">Payments</h2>
          {data.payments.length === 0 ? <p className="mt-3 text-sm text-slate-500">No payments yet.</p> : null}
          <div className="mt-3 space-y-2">
            {data.payments.map((payment) => (
              <div key={payment.id} className="rounded-xl bg-slate-50 p-3 text-sm">
                <div className="flex justify-between">
                  <span>{payment.method}</span>
                  <span>{formatINR(payment.amount)}</span>
                </div>
                <div className="text-xs text-slate-500">
                  {payment.status} · {payment.provider} · {payment.providerPaymentId ?? '—'}
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">Shipping</h2>
          {data.shippingAddress ? (
            <p className="mt-3 text-sm text-slate-600">
              {data.shippingAddress.name ?? data.customer.name}
              <br />
              {data.shippingAddress.line1}
              {data.shippingAddress.line2 ? `, ${data.shippingAddress.line2}` : ''}
              <br />
              {data.shippingAddress.city}, {data.shippingAddress.state} {data.shippingAddress.pincode}
            </p>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No shipping address.</p>
          )}
          {data.notes ? <p className="mt-3 text-sm text-slate-500">Note: {data.notes}</p> : null}
        </Card>
      </div>
    </div>
  );
}
