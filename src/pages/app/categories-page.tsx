import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { catalogApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { Badge, Card, Label } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';

export function CategoriesPage() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await catalogApi.categories()).data.data,
  });
  const brands = useQuery({
    queryKey: ['brands'],
    queryFn: async () => (await catalogApi.brands()).data.data,
  });
  const brandForm = useForm({ defaultValues: { name: '' } });
  const form = useForm({ defaultValues: { name: '', parentId: '' } });
  const createBrand = useMutation({
    mutationFn: (values: { name: string }) => catalogApi.createBrand(values),
    onSuccess: async () => {
      toast.success('Brand created');
      brandForm.reset();
      await queryClient.invalidateQueries({ queryKey: ['brands'] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
  const create = useMutation({
    mutationFn: (values: { name: string; parentId: string }) =>
      catalogApi.createCategory({ name: values.name, parentId: values.parentId || undefined }),
    onSuccess: async () => {
      toast.success('Category created');
      setOpen(false);
      form.reset();
      await queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Categories</h1>
          <p className="text-sm text-slate-500">Nested categories, isolated per company.</p>
        </div>
        <Button onClick={() => setOpen(true)}>Add category</Button>
      </div>
      <Card className="mt-6 overflow-hidden">
        {isLoading ? <p className="p-6 text-sm text-slate-500">Loading…</p> : null}
        {isError ? <p className="p-6 text-sm text-red-600">Could not load categories.</p> : null}
        {data ? (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Slug</th>
                <th className="px-4 py-3 font-medium">Parent</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium">{row.name}</td>
                  <td className="px-4 py-3">{row.slug}</td>
                  <td className="px-4 py-3">{data.find((c) => c.id === row.parentId)?.name ?? '—'}</td>
                  <td className="px-4 py-3">
                    <Badge tone={row.status === 'ACTIVE' ? 'green' : 'slate'}>{row.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </Card>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <Card className="w-full max-w-md p-6">
            <h2 className="text-lg font-semibold">New category</h2>
            <form className="mt-4 space-y-3" onSubmit={form.handleSubmit((v) => create.mutate(v))}>
              <div>
                <Label>Name</Label>
                <Input {...form.register('name', { required: true })} />
              </div>
              <div>
                <Label>Parent</Label>
                <select className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" {...form.register('parentId')}>
                  <option value="">Top level</option>
                  {data?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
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

      <Card className="mt-6 p-5">
        <h2 className="font-semibold">Brands</h2>
        <form className="mt-3 flex gap-2" onSubmit={brandForm.handleSubmit((v) => createBrand.mutate(v))}>
          <Input placeholder="Brand name" {...brandForm.register('name', { required: true })} />
          <Button type="submit">Add</Button>
        </form>
        <div className="mt-3 flex flex-wrap gap-2">
          {brands.data?.map((b) => (
            <Badge key={b.id} tone="slate">
              {b.name}
            </Badge>
          ))}
        </div>
      </Card>
    </div>
  );
}
