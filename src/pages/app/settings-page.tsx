import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { tenantAppApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { Badge, Card, Label } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useEffect } from 'react';

export function TenantSettingsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['company-settings'],
    queryFn: async () => (await tenantAppApi.company()).data.data,
  });
  const form = useForm({
    defaultValues: { name: '', businessName: '', mobile: '', address: '', gstNumber: '' },
  });

  useEffect(() => {
    if (data) {
      form.reset({
        name: data.name,
        businessName: data.businessName,
        mobile: data.mobile,
        address: data.address ?? '',
        gstNumber: data.gstNumber ?? '',
      });
    }
  }, [data, form]);

  const save = useMutation({
    mutationFn: (values: Record<string, string>) => tenantAppApi.updateCompany(values),
    onSuccess: async () => {
      toast.success('Settings saved');
      await queryClient.invalidateQueries({ queryKey: ['company-settings'] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  if (isLoading) return <p className="text-sm text-slate-500">Loading settings…</p>;
  if (isError || !data) return <p className="text-sm text-red-600">Could not load settings.</p>;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold">Company settings</h1>
      <p className="mt-1 text-sm text-slate-500">Subscription and feature flags are managed by the platform owner.</p>
      <Card className="mt-6 p-5">
        <form className="space-y-4" onSubmit={form.handleSubmit((values) => save.mutate(values))}>
          <div>
            <Label>Company name</Label>
            <Input {...form.register('name')} />
          </div>
          <div>
            <Label>Business name</Label>
            <Input {...form.register('businessName')} />
          </div>
          <div>
            <Label>Mobile</Label>
            <Input {...form.register('mobile')} />
          </div>
          <div>
            <Label>Address</Label>
            <Input {...form.register('address')} />
          </div>
          <div>
            <Label>GST number</Label>
            <Input {...form.register('gstNumber')} />
          </div>
          <Button type="submit" disabled={save.isPending}>
            Save
          </Button>
        </form>
      </Card>
      <Card className="mt-4 p-5">
        <h2 className="font-semibold">Enabled features</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {(data.features ?? [])
            .filter((f) => f.isEnabled)
            .map((f) => (
              <Badge key={f.featureKey} tone="blue">
                {f.featureKey.replace('ENABLE_', '').replaceAll('_', ' ')}
              </Badge>
            ))}
          {(data.features ?? []).every((f) => !f.isEnabled) ? (
            <span className="text-sm text-slate-500">Core ERP only (Basic)</span>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
