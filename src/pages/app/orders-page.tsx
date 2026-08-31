import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '@/api/endpoints';
import { Badge, Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDate, formatINR } from '@/lib/utils';
import { useState } from 'react';
import type { OrderStatus } from '@/types/api';

const STATUSES: Array<OrderStatus | ''> = [
  '',
  'PENDING_PAYMENT',
  'CONFIRMED',
  'PROCESSING',
  'PACKING',
  'READY_TO_SHIP',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];

const SOURCES = ['', 'MANUAL', 'WHATSAPP', 'WEBSITE', 'AMAZON', 'FLIPKART'];

export function statusTone(status: string): 'green' | 'amber' | 'red' | 'blue' | 'slate' {
  if (status === 'CONFIRMED' || status === 'DELIVERED' || status === 'PAID') return 'green';
  if (status === 'PENDING_PAYMENT' || status === 'NEW' || status === 'PROCESSING') return 'amber';
  if (status === 'CANCELLED' || status === 'FAILED') return 'red';
  if (status === 'SHIPPED' || status === 'READY_TO_SHIP') return 'blue';
  return 'slate';
}

const selectClass = 'h-10 rounded-lg border border-slate-200 px-3 text-sm';

export function OrdersPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [source, setSource] = useState('');
  const { data, isLoading, isError } = useQuery({
    queryKey: ['orders', search, status, source],
    queryFn: async () =>
      (
        await ordersApi.list({
          search: search || undefined,
          status: status || undefined,
          source: source || undefined,
        })
      ).data.data,
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Orders</h1>
          <p className="text-sm text-slate-500">Manual, WhatsApp, and marketplace orders in one queue.</p>
        </div>
        <Link to="/app/orders/new">
          <Button>New order</Button>
        </Link>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Input
          className="max-w-sm"
          placeholder="Search order, customer, or mobile"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className={selectClass} value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUSES.map((value) => (
            <option key={value || 'all'} value={value}>
              {value ? value.replaceAll('_', ' ') : 'All statuses'}
            </option>
          ))}
        </select>
        <select className={selectClass} value={source} onChange={(e) => setSource(e.target.value)}>
          {SOURCES.map((value) => (
            <option key={value || 'all'} value={value}>
              {value || 'All channels'}
            </option>
          ))}
        </select>
      </div>
      <Card className="mt-4 overflow-hidden">
        {isLoading ? <p className="p-6 text-sm text-slate-500">Loading orders…</p> : null}
        {isError ? <p className="p-6 text-sm text-red-600">Could not load orders.</p> : null}
        {data?.length === 0 ? <p className="p-6 text-sm text-slate-500">No orders yet.</p> : null}
        {data && data.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Channel</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <Link className="font-medium text-blue-700" to={`/app/orders/${row.id}`}>
                      {row.orderNumber}
                    </Link>
                    <div className="text-xs text-slate-500">{formatDate(row.createdAt)}</div>
                  </td>
                  <td className="px-4 py-3">
                    {row.customer.name}
                    <div className="text-xs text-slate-500">{row.customer.mobile}</div>
                  </td>
                  <td className="px-4 py-3">{row.source}</td>
                  <td className="px-4 py-3">
                    <Badge tone={statusTone(row.status)}>{row.status.replaceAll('_', ' ')}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={statusTone(row.paymentStatus)}>{row.paymentStatus}</Badge>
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
