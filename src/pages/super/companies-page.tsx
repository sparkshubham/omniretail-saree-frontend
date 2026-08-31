import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { tenantsApi, plansApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { Badge, Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/card';
import { formatDate } from '@/lib/utils';

const statusTone = {
  ACTIVE: 'green',
  TRIAL: 'blue',
  INACTIVE: 'slate',
  SUSPENDED: 'red',
} as const;

export function CompaniesPage() {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['tenants', search],
    queryFn: async () => (await tenantsApi.list({ search: search || undefined })).data.data,
  });
  const plans = useQuery({
    queryKey: ['plans'],
    queryFn: async () => (await plansApi.list()).data.data,
  });
  const form = useForm({
    defaultValues: {
      name: '',
      businessName: '',
      slug: '',
      email: '',
      mobile: '',
      planId: '',
      adminEmail: '',
      adminPassword: '',
      adminFirstName: 'Company',
      adminLastName: 'Admin',
    },
  });

  const create = useMutation({
    mutationFn: async (values: Record<string, string>) => {
      const body = { ...values, businessName: values.businessName || values.name };
      return tenantsApi.create(body);
    },
    onSuccess: async () => {
      toast.success('Company created');
      setOpen(false);
      form.reset();
      await queryClient.invalidateQueries({ queryKey: ['tenants'] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Companies</h1>
          <p className="text-sm text-slate-500">Each company is a fully isolated tenant.</p>
        </div>
        <Button onClick={() => setOpen(true)}>Create company</Button>
      </div>
      <Input
        className="mt-6 max-w-sm"
        placeholder="Search name, slug, email"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <Card className="mt-4 overflow-hidden">
        {isLoading ? <p className="p-6 text-sm text-slate-500">Loading companies…</p> : null}
        {isError ? <p className="p-6 text-sm text-red-600">Could not load companies.</p> : null}
        {data ? (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Company</th>
                <th className="px-4 py-3 font-medium">Slug</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Plan</th>
                <th className="px-4 py-3 font-medium">Users</th>
                <th className="px-4 py-3 font-medium">Created</th>
              </tr>
            </thead>
            <tbody>
              {data.map((tenant) => (
                <tr key={tenant.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <Link className="font-medium text-blue-700" to={`/super/companies/${tenant.id}`}>
                      {tenant.name}
                    </Link>
                    <div className="text-xs text-slate-500">{tenant.email}</div>
                  </td>
                  <td className="px-4 py-3">{tenant.slug}</td>
                  <td className="px-4 py-3">
                    <Badge tone={statusTone[tenant.status]}>{tenant.status}</Badge>
                  </td>
                  <td className="px-4 py-3">{tenant.subscriptions?.[0]?.plan.name ?? '—'}</td>
                  <td className="px-4 py-3">{tenant._count?.users ?? 0}</td>
                  <td className="px-4 py-3">{formatDate(tenant.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </Card>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <Card className="max-h-[90vh] w-full max-w-lg overflow-auto p-6">
            <h2 className="text-lg font-semibold">New company</h2>
            <form
              className="mt-4 space-y-3"
              onSubmit={form.handleSubmit((values) => create.mutate(values))}
            >
              <div>
                <Label>Name</Label>
                <Input {...form.register('name', { required: true })} />
              </div>
              <div>
                <Label>Slug</Label>
                <Input {...form.register('slug', { required: true })} placeholder="royal-saree" />
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" {...form.register('email', { required: true })} />
              </div>
              <div>
                <Label>Mobile</Label>
                <Input {...form.register('mobile', { required: true })} />
              </div>
              <div>
                <Label>Plan</Label>
                <select className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" {...form.register('planId')}>
                  <option value="">Basic (default)</option>
                  {plans.data?.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Admin email</Label>
                <Input type="email" {...form.register('adminEmail')} />
              </div>
              <div>
                <Label>Admin password</Label>
                <Input type="password" {...form.register('adminPassword')} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={create.isPending}>
                  Create
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
