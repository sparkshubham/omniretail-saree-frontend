import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { warehousesApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { Badge, Card, Label } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';

export function WarehousesPage() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['warehouses'],
    queryFn: async () => (await warehousesApi.list()).data.data,
  });
  const form = useForm({ defaultValues: { name: '', code: '', address: '' } });
  const create = useMutation({
    mutationFn: (values: Record<string, string>) => warehousesApi.create(values),
    onSuccess: async () => {
      toast.success('Warehouse created');
      setOpen(false);
      form.reset();
      await queryClient.invalidateQueries({ queryKey: ['warehouses'] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Warehouses</h1>
          <p className="text-sm text-slate-500">A second warehouse requires the multi-warehouse feature flag.</p>
        </div>
        <Button onClick={() => setOpen(true)}>Add warehouse</Button>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {isLoading ? <p className="text-sm text-slate-500">Loading warehouses…</p> : null}
        {isError ? <p className="text-sm text-red-600">Could not load warehouses.</p> : null}
        {data?.map((row) => (
          <Card key={row.id} className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-semibold">{row.name}</h2>
                <p className="text-sm text-slate-500">{row.code}</p>
              </div>
              <div className="flex gap-2">
                {row.isDefault ? <Badge tone="blue">Default</Badge> : null}
                <Badge tone={row.status === 'ACTIVE' ? 'green' : 'slate'}>{row.status}</Badge>
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-600">{row.address ?? 'No address'}</p>
          </Card>
        ))}
      </div>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <Card className="w-full max-w-md p-6">
            <h2 className="text-lg font-semibold">New warehouse</h2>
            <form className="mt-4 space-y-3" onSubmit={form.handleSubmit((v) => create.mutate(v))}>
              <div>
                <Label>Name</Label>
                <Input {...form.register('name', { required: true })} />
              </div>
              <div>
                <Label>Code</Label>
                <Input {...form.register('code', { required: true })} placeholder="DELHI" />
              </div>
              <div>
                <Label>Address</Label>
                <Input {...form.register('address')} />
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
