import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { tenantsApi, plansApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { Badge, Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';

export function CompanyDetailPage() {
  const { id = '' } = useParams();
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['tenant', id],
    queryFn: async () => (await tenantsApi.get(id)).data.data,
    enabled: Boolean(id),
  });
  const plans = useQuery({
    queryKey: ['plans'],
    queryFn: async () => (await plansApi.list()).data.data,
  });

  const mutateStatus = useMutation({
    mutationFn: async (action: 'activate' | 'suspend') =>
      action === 'activate' ? tenantsApi.activate(id) : tenantsApi.suspend(id),
    onSuccess: async () => {
      toast.success('Company updated');
      await queryClient.invalidateQueries({ queryKey: ['tenant', id] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const assignPlan = useMutation({
    mutationFn: async (planId: string) => tenantsApi.assignPlan(id, planId),
    onSuccess: async () => {
      toast.success('Plan assigned and features synced');
      await queryClient.invalidateQueries({ queryKey: ['tenant', id] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const toggleFeature = useMutation({
    mutationFn: async (features: Array<{ featureKey: string; isEnabled: boolean }>) =>
      tenantsApi.updateFeatures(id, features),
    onSuccess: async () => {
      toast.success('Features updated');
      await queryClient.invalidateQueries({ queryKey: ['tenant', id] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  if (isLoading) return <p className="text-sm text-slate-500">Loading company…</p>;
  if (isError || !data) return <p className="text-sm text-red-600">Company not found.</p>;

  const currentPlan = data.subscriptions?.[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{data.name}</h1>
          <p className="text-sm text-slate-500">
            {data.slug}.omni.local · {data.email}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => mutateStatus.mutate('activate')}>
            Activate
          </Button>
          <Button variant="danger" onClick={() => mutateStatus.mutate('suspend')}>
            Suspend
          </Button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <div className="text-sm text-slate-500">Status</div>
          <div className="mt-2">
            <Badge
              tone={
                data.status === 'ACTIVE' ? 'green' : data.status === 'SUSPENDED' ? 'red' : data.status === 'TRIAL' ? 'blue' : 'slate'
              }
            >
              {data.status}
            </Badge>
          </div>
        </Card>
        <Card className="p-5">
          <div className="text-sm text-slate-500">GST</div>
          <div className="mt-2 font-medium">{data.gstNumber ?? '—'}</div>
        </Card>
        <Card className="p-5">
          <div className="text-sm text-slate-500">Trial ends</div>
          <div className="mt-2 font-medium">{data.trialEndDate ? formatDate(data.trialEndDate) : '—'}</div>
        </Card>
      </div>
      <Card className="p-5">
        <h2 className="font-semibold">Subscription</h2>
        <p className="mt-1 text-sm text-slate-500">Current plan: {currentPlan?.plan.name ?? 'None'}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {plans.data?.map((plan) => (
            <Button key={plan.id} variant="outline" size="sm" onClick={() => assignPlan.mutate(plan.id)}>
              Assign {plan.name}
            </Button>
          ))}
        </div>
      </Card>
      <Card className="p-5">
        <h2 className="font-semibold">Feature flags</h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {(data.features ?? []).map((feature) => (
            <label key={feature.featureKey} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm">
              <span>{feature.featureKey.replace('ENABLE_', '').replaceAll('_', ' ')}</span>
              <input
                type="checkbox"
                checked={feature.isEnabled}
                onChange={(e) => {
                  const next = (data.features ?? []).map((f) =>
                    f.featureKey === feature.featureKey ? { ...f, isEnabled: e.target.checked } : f,
                  );
                  toggleFeature.mutate(next);
                }}
              />
            </label>
          ))}
        </div>
      </Card>
    </div>
  );
}
