import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, ShoppingCart, Wallet } from 'lucide-react';
import { tenantAppApi } from '@/api/endpoints';
import { Card } from '@/components/ui/card';
import { formatINR } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';

export function TenantDashboardPage() {
  const { user } = useAuth();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['tenant-dashboard'],
    queryFn: async () => (await tenantAppApi.dashboard()).data.data,
  });

  if (isLoading) return <p className="text-sm text-slate-500">Loading dashboard…</p>;
  if (isError || !data) return <p className="text-sm text-red-600">Could not load dashboard.</p>;

  const cards = [
    { label: 'Today sales', value: formatINR(data.todaySales), icon: Wallet },
    { label: 'Today orders', value: data.todayOrders, icon: ShoppingCart },
    { label: 'Pending orders', value: data.pendingOrders, icon: ShoppingCart },
    { label: 'Low stock', value: `${data.lowStock} variants`, icon: AlertTriangle },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold">Good day, {user?.firstName}</h1>
      <p className="mt-1 text-sm text-slate-500">
        {data.productCount ?? 0} products · {data.customerCount ?? 0} customers · {data.staffCount} staff
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label} className="p-5">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-sm">{card.label}</span>
              <card.icon className="h-4 w-4" />
            </div>
            <div className="mt-3 text-2xl font-semibold">{card.value}</div>
          </Card>
        ))}
      </div>
      <Card className="mt-6 p-5">
        <h2 className="font-semibold">Sales by channel</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-5">
          {Object.entries(data.salesByChannel).map(([channel, amount]) => (
            <div key={channel} className="rounded-xl bg-slate-50 p-3">
              <div className="text-xs text-slate-500">{channel}</div>
              <div className="mt-1 font-semibold">{formatINR(amount)}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
