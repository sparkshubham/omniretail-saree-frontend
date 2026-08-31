import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { catalogApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { Badge, Card, Label } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatINR } from '@/lib/utils';
import { useState } from 'react';

export function ProductDetailPage() {
  const { id = '' } = useParams();
  const queryClient = useQueryClient();
  const [variantOpen, setVariantOpen] = useState(false);
  const { data, isLoading, isError } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => (await catalogApi.product(id)).data.data,
    enabled: Boolean(id),
  });
  const variantForm = useForm({
    defaultValues: { sku: '', color: '', size: '', sellingPrice: '', minimumStockLevel: '0' },
  });
  const addVariant = useMutation({
    mutationFn: (values: Record<string, string>) =>
      catalogApi.addVariant(id, {
        sku: values.sku,
        color: values.color || undefined,
        size: values.size || undefined,
        sellingPrice: values.sellingPrice ? Number(values.sellingPrice) : undefined,
        minimumStockLevel: Number(values.minimumStockLevel || 0),
      }),
    onSuccess: async () => {
      toast.success('Variant added');
      setVariantOpen(false);
      variantForm.reset();
      await queryClient.invalidateQueries({ queryKey: ['product', id] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  if (isLoading) return <p className="text-sm text-slate-500">Loading product…</p>;
  if (isError || !data) return <p className="text-sm text-red-600">Product not found.</p>;

  const attrs = data.attributes ?? {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{data.name}</h1>
          <p className="text-sm text-slate-500">
            {data.sku} · {data.category?.name ?? 'Uncategorised'}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to={`/app/products/${id}/edit`}>
            <Button variant="outline">Edit</Button>
          </Link>
          <Button onClick={() => setVariantOpen(true)}>Add variant</Button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="p-4">
          <div className="text-xs text-slate-500">Selling price</div>
          <div className="mt-1 text-lg font-semibold">{formatINR(data.sellingPrice)}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-slate-500">MRP</div>
          <div className="mt-1 text-lg font-semibold">{formatINR(data.mrp)}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-slate-500">GST / HSN</div>
          <div className="mt-1 text-lg font-semibold">
            {data.gstRate}% · {data.hsnCode ?? '—'}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-slate-500">Status</div>
          <div className="mt-1">
            <Badge tone={data.status === 'ACTIVE' ? 'green' : 'slate'}>{data.status}</Badge>
          </div>
        </Card>
      </div>
      <Card className="p-5">
        <h2 className="font-semibold">Attributes</h2>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          {Object.entries(attrs)
            .filter(([, v]) => Boolean(v))
            .map(([k, v]) => (
              <Badge key={k} tone="blue">
                {k}: {v}
              </Badge>
            ))}
          {Object.values(attrs).every((v) => !v) ? <span className="text-slate-500">No extra attributes</span> : null}
        </div>
      </Card>
      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 font-semibold">Variants & stock</div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">SKU</th>
              <th className="px-4 py-3 font-medium">Colour / size</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Physical</th>
              <th className="px-4 py-3 font-medium">Reserved</th>
              <th className="px-4 py-3 font-medium">Available</th>
              <th className="px-4 py-3 font-medium">Min</th>
            </tr>
          </thead>
          <tbody>
            {data.variants.map((v) => (
              <tr key={v.id} className="border-t border-slate-100">
                <td className="px-4 py-3">{v.sku}</td>
                <td className="px-4 py-3">
                  {v.color ?? '—'} / {v.size ?? '—'}
                </td>
                <td className="px-4 py-3">{formatINR(v.sellingPrice)}</td>
                <td className="px-4 py-3">{v.physicalStock}</td>
                <td className="px-4 py-3">{v.reservedStock}</td>
                <td className="px-4 py-3 font-medium">{v.availableStock}</td>
                <td className="px-4 py-3">{v.minimumStockLevel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      {variantOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <Card className="w-full max-w-md p-6">
            <h2 className="text-lg font-semibold">Add variant</h2>
            <form className="mt-4 space-y-3" onSubmit={variantForm.handleSubmit((v) => addVariant.mutate(v))}>
              <div>
                <Label>SKU</Label>
                <Input {...variantForm.register('sku', { required: true })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Colour</Label>
                  <Input {...variantForm.register('color')} />
                </div>
                <div>
                  <Label>Size</Label>
                  <Input {...variantForm.register('size')} />
                </div>
              </div>
              <div>
                <Label>Selling price</Label>
                <Input type="number" {...variantForm.register('sellingPrice')} />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setVariantOpen(false)}>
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
