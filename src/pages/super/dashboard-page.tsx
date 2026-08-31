import { useQuery } from '@tanstack/react-query';
import { Building2, CreditCard, Users } from 'lucide-react';
import { platformApi } from '@/api/endpoints';
import { Card } from '@/components/ui/card';
import { formatINR } from '@/lib/utils';

export function SuperDashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['platform-stats'],
    queryFn: async () => (await platformApi.stats()).data.data,
  });

  if (isLoading) return <p className="text-sm text-slate-500">Loading platform metrics…</p>;
  if (isError || !data) return <p className="text-sm text-red-600">Could not load dashboard.</p>;

  const cards = [
    { label: 'Total companies', value: data.totalCompanies, icon: Building2 },
    { label: 'Active', value: data.activeCompanies, icon: Building2 },
    { label: 'Trial', value: data.trialCompanies, icon: Building2 },
    { label: 'Inactive', value: data.inactiveCompanies, icon: Building2 },
    { label: 'Total users', value: data.totalUsers, icon: Users },
    { label: 'Active subscriptions', value: data.activeSubscriptions, icon: CreditCard },
    { label: 'MRR', value: formatINR(data.monthlyRecurringRevenue), icon: CreditCard },
    { label: 'Platform GMV', value: formatINR(data.totalPlatformSales), icon: CreditCard },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold">Platform overview</h1>
      <p className="mt-1 text-sm text-slate-500">Companies, subscriptions, and usage across all tenants.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label} className="p-5">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-sm">{card.label}</span>
              <card.icon className="h-4 w-4" />
            </div>
            <div className="mt-3 text-2xl font-semibold text-slate-900">{card.value}</div>
          </Card>
        ))}
      </div>
      <Card className="mt-6 p-5">
        <h2 className="font-semibold">Catalog & orders</h2>
        <p className="mt-1 text-sm text-slate-500">
          {data.totalProducts} products · {data.totalOrders} orders across all companies.
        </p>
      </Card>
    </div>
  );
}
