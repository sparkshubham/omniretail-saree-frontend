import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { customersApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { Card, Label } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatINR } from '@/lib/utils';
import { useState } from 'react';

export function CustomersPage() {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['customers', search],
    queryFn: async () => (await customersApi.list({ search: search || undefined })).data.data,
  });
  const form = useForm({
    defaultValues: { name: '', mobile: '', email: '', city: '', state: '', pincode: '', line1: '' },
  });
  const create = useMutation({
    mutationFn: (v: Record<string, string>) =>
      customersApi.create({
        name: v.name,
        mobile: v.mobile,
        email: v.email || undefined,
        address: v.line1
          ? { line1: v.line1, city: v.city, state: v.state, pincode: v.pincode }
          : undefined,
      }),
    onSuccess: async () => {
      toast.success('Customer created');
      setOpen(false);
      form.reset();
      await queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Customers</h1>
          <p className="text-sm text-slate-500">Mobile is unique per company.</p>
        </div>
        <Button onClick={() => setOpen(true)}>Add customer</Button>
      </div>
      <Input className="mt-6 max-w-sm" placeholder="Search name or mobile" value={search} onChange={(e) => setSearch(e.target.value)} />
      <Card className="mt-4 overflow-hidden">
        {isLoading ? <p className="p-6 text-sm text-slate-500">Loading customers…</p> : null}
        {isError ? <p className="p-6 text-sm text-red-600">Could not load customers.</p> : null}
        {data ? (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Mobile</th>
                <th className="px-4 py-3 font-medium">Orders</th>
                <th className="px-4 py-3 font-medium">Purchase</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <Link className="font-medium text-blue-700" to={`/app/customers/${row.id}`}>
                      {row.name}
                    </Link>
                    <div className="text-xs text-slate-500">{row.email ?? ''}</div>
                  </td>
                  <td className="px-4 py-3">{row.mobile}</td>
                  <td className="px-4 py-3">{row.totalOrders}</td>
                  <td className="px-4 py-3">{formatINR(row.totalPurchase)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </Card>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <Card className="max-h-[90vh] w-full max-w-lg overflow-auto p-6">
            <h2 className="text-lg font-semibold">New customer</h2>
            <form className="mt-4 space-y-3" onSubmit={form.handleSubmit((v) => create.mutate(v))}>
              <div>
                <Label>Name</Label>
                <Input {...form.register('name', { required: true })} />
              </div>
              <div>
                <Label>Mobile</Label>
                <Input {...form.register('mobile', { required: true })} />
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" {...form.register('email')} />
              </div>
              <div>
                <Label>Address line</Label>
                <Input {...form.register('line1')} />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Input placeholder="City" {...form.register('city')} />
                <Input placeholder="State" {...form.register('state')} />
                <Input placeholder="PIN" {...form.register('pincode')} />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save</Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
