import { useQuery } from '@tanstack/react-query';
import { reportsApi } from '@/api/endpoints';
import { Card } from '@/components/ui/card';
import { formatINR } from '@/lib/utils';

export function ReportsPage() {
  const sales = useQuery({ queryKey: ['rpt-sales'], queryFn: async () => (await reportsApi.sales()).data.data });
  const inventory = useQuery({ queryKey: ['rpt-inv'], queryFn: async () => (await reportsApi.inventory()).data.data });
  const products = useQuery({ queryKey: ['rpt-prod'], queryFn: async () => (await reportsApi.products()).data.data });
  const customers = useQuery({ queryKey: ['rpt-cust'], queryFn: async () => (await reportsApi.customers()).data.data });
  const gst = useQuery({ queryKey: ['rpt-gst'], queryFn: async () => (await reportsApi.gst()).data.data });

  return (
    <div>
      <h1 className="text-2xl font-semibold">Reports</h1>
      <p className="text-sm text-slate-500">Sales, inventory value, product mix, customers, and GST collected.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5">
          <div className="text-sm text-slate-500">GMV</div>
          <div className="mt-2 text-2xl font-semibold">{formatINR(sales.data?.gmv ?? 0)}</div>
        </Card>
        <Card className="p-5">
          <div className="text-sm text-slate-500">GST collected</div>
          <div className="mt-2 text-2xl font-semibold">{formatINR(gst.data?.gstCollected ?? 0)}</div>
        </Card>
        <Card className="p-5">
          <div className="text-sm text-slate-500">Stock value</div>
          <div className="mt-2 text-2xl font-semibold">{formatINR(inventory.data?.stockValue ?? 0)}</div>
        </Card>
        <Card className="p-5">
          <div className="text-sm text-slate-500">Low stock SKUs</div>
          <div className="mt-2 text-2xl font-semibold">{inventory.data?.lowStockCount ?? 0}</div>
        </Card>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-semibold">Sales by channel</h2>
          <div className="mt-3 space-y-2 text-sm">
            {Object.entries(sales.data?.byChannel ?? {}).map(([channel, amount]) => (
              <div key={channel} className="flex justify-between">
                <span>{channel}</span>
                <span>{formatINR(amount)}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">Top products</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {products.data?.map((row) => (
              <li key={row.productId} className="flex justify-between">
                <span>{row.productName}</span>
                <span>
                  {row.quantity} · {formatINR(row.sales)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">Top customers</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {customers.data?.map((row) => (
              <li key={row.id} className="flex justify-between">
                <span>{row.name}</span>
                <span>{formatINR(row.totalPurchase)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
