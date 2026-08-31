import { useQuery } from '@tanstack/react-query';
import { plansApi } from '@/api/endpoints';
import { Badge, Card } from '@/components/ui/card';
import { formatINR } from '@/lib/utils';

export function PlansPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['plans'],
    queryFn: async () => (await plansApi.list(true)).data.data,
  });

  if (isLoading) return <p className="text-sm text-slate-500">Loading plans…</p>;
  if (isError || !data) return <p className="text-sm text-red-600">Could not load plans.</p>;

  return (
    <div>
      <h1 className="text-2xl font-semibold">Subscription plans</h1>
      <p className="mt-1 text-sm text-slate-500">Plan feature keys control tenant access via backend guards.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {data.map((plan) => (
          <Card key={plan.id} className="p-5">
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-semibold">{plan.name}</h2>
              <Badge tone={plan.isActive ? 'green' : 'slate'}>{plan.isActive ? 'Active' : 'Off'}</Badge>
            </div>
            <p className="mt-2 text-sm text-slate-500">{plan.description}</p>
            <div className="mt-4 text-2xl font-semibold">
              {plan.isCustom ? 'Custom' : formatINR(Number(plan.priceMonthly))}
              {!plan.isCustom ? <span className="text-sm font-normal text-slate-500"> / month</span> : null}
            </div>
            <ul className="mt-4 space-y-1 text-sm text-slate-600">
              {(plan.featureKeys.length ? plan.featureKeys : ['Core ERP']).map((key) => (
                <li key={key}>• {key.replace('ENABLE_', '').replaceAll('_', ' ')}</li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
