import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { inventoryApi, warehousesApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { Badge, Card, Label } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';

type Dialog = 'opening' | 'adjust' | 'transfer' | null;

export function InventoryPage() {
  const [warehouseId, setWarehouseId] = useState('');
  const [lowStock, setLowStock] = useState(false);
  const [dialog, setDialog] = useState<Dialog>(null);
  const queryClient = useQueryClient();
  const warehouses = useQuery({ queryKey: ['warehouses'], queryFn: async () => (await warehousesApi.list()).data.data });
  const { data, isLoading, isError } = useQuery({
    queryKey: ['inventory', warehouseId, lowStock],
    queryFn: async () =>
      (await inventoryApi.list({ warehouseId: warehouseId || undefined, lowStock: lowStock || undefined })).data.data,
  });
  const ledger = useQuery({
    queryKey: ['ledger', warehouseId],
    queryFn: async () => (await inventoryApi.ledger({ warehouseId: warehouseId || undefined })).data.data,
  });

  const openingForm = useForm({ defaultValues: { variantId: '', warehouseId: '', quantity: '0', notes: '' } });
  const adjustForm = useForm({ defaultValues: { variantId: '', warehouseId: '', quantity: '0', notes: '' } });
  const transferForm = useForm({
    defaultValues: { fromWarehouseId: '', toWarehouseId: '', variantId: '', quantity: '1', notes: '' },
  });

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ['inventory'] });
    await queryClient.invalidateQueries({ queryKey: ['ledger'] });
    await queryClient.invalidateQueries({ queryKey: ['tenant-dashboard'] });
  };

  const opening = useMutation({
    mutationFn: (v: Record<string, string>) =>
      inventoryApi.opening({
        variantId: v.variantId,
        warehouseId: v.warehouseId,
        quantity: Number(v.quantity),
        notes: v.notes,
      }),
    onSuccess: async () => {
      toast.success('Opening stock posted');
      setDialog(null);
      await invalidate();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
  const adjust = useMutation({
    mutationFn: (v: Record<string, string>) =>
      inventoryApi.adjustment({
        variantId: v.variantId,
        warehouseId: v.warehouseId,
        quantity: Number(v.quantity),
        notes: v.notes,
      }),
    onSuccess: async () => {
      toast.success('Adjustment posted to ledger');
      setDialog(null);
      await invalidate();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
  const transfer = useMutation({
    mutationFn: (v: Record<string, string>) =>
      inventoryApi.transfer({
        fromWarehouseId: v.fromWarehouseId,
        toWarehouseId: v.toWarehouseId,
        notes: v.notes,
        items: [{ variantId: v.variantId, quantity: Number(v.quantity) }],
      }),
    onSuccess: async () => {
      toast.success('Stock transferred');
      setDialog(null);
      await invalidate();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const variantOptions = Array.from(new Map((data ?? []).map((row) => [row.variantId, row])).values());

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Inventory</h1>
          <p className="text-sm text-slate-500">Available = physical − reserved. Movements write to the ledger.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setDialog('opening')}>
            Opening stock
          </Button>
          <Button variant="outline" onClick={() => setDialog('adjust')}>
            Adjust
          </Button>
          <Button variant="outline" onClick={() => setDialog('transfer')}>
            Transfer
          </Button>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <select
          className="h-10 rounded-lg border border-slate-200 px-3 text-sm"
          value={warehouseId}
          onChange={(e) => setWarehouseId(e.target.value)}
        >
          <option value="">All warehouses</option>
          {warehouses.data?.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" checked={lowStock} onChange={(e) => setLowStock(e.target.checked)} />
          Low stock only
        </label>
      </div>
      <Card className="overflow-hidden">
        {isLoading ? <p className="p-6 text-sm text-slate-500">Loading stock…</p> : null}
        {isError ? <p className="p-6 text-sm text-red-600">Could not load inventory.</p> : null}
        {data ? (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">SKU</th>
                <th className="px-4 py-3 font-medium">Warehouse</th>
                <th className="px-4 py-3 font-medium">Physical</th>
                <th className="px-4 py-3 font-medium">Reserved</th>
                <th className="px-4 py-3 font-medium">Available</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={`${row.variantId}-${row.warehouseId}`} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <div className="font-medium">{row.productName}</div>
                    <div className="text-xs text-slate-500">
                      {row.color ?? '—'} {row.size ?? ''}
                    </div>
                  </td>
                  <td className="px-4 py-3">{row.sku}</td>
                  <td className="px-4 py-3">{row.warehouseName ?? '—'}</td>
                  <td className="px-4 py-3">{row.physicalStock}</td>
                  <td className="px-4 py-3">{row.reservedStock}</td>
                  <td className="px-4 py-3">
                    <span className="font-medium">{row.availableStock}</span>
                    {row.isLowStock ? (
                      <Badge tone="amber">Low</Badge>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </Card>
      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 font-semibold">Ledger</div>
        {ledger.isLoading ? <p className="p-6 text-sm text-slate-500">Loading ledger…</p> : null}
        {ledger.data ? (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">When</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">SKU</th>
                <th className="px-4 py-3 font-medium">Qty</th>
                <th className="px-4 py-3 font-medium">Physical Δ</th>
              </tr>
            </thead>
            <tbody>
              {ledger.data.map((row) => (
                <tr key={row.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">{new Date(row.createdAt).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">{row.transactionType.replaceAll('_', ' ')}</td>
                  <td className="px-4 py-3">{row.variant.sku}</td>
                  <td className="px-4 py-3">{row.quantity}</td>
                  <td className="px-4 py-3">{row.physicalDelta > 0 ? `+${row.physicalDelta}` : row.physicalDelta}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </Card>

      {dialog === 'opening' || dialog === 'adjust' ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <Card className="w-full max-w-md p-6">
            <h2 className="text-lg font-semibold">{dialog === 'opening' ? 'Opening stock' : 'Stock adjustment'}</h2>
            <form
              className="mt-4 space-y-3"
              onSubmit={(dialog === 'opening' ? openingForm : adjustForm).handleSubmit((v) =>
                dialog === 'opening' ? opening.mutate(v) : adjust.mutate(v),
              )}
            >
              <div>
                <Label>Variant</Label>
                <select
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                  {...(dialog === 'opening' ? openingForm.register('variantId', { required: true }) : adjustForm.register('variantId', { required: true }))}
                >
                  <option value="">Select</option>
                  {variantOptions.map((row) => (
                    <option key={row.variantId} value={row.variantId}>
                      {row.sku} — {row.productName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Warehouse</Label>
                <select
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                  {...(dialog === 'opening' ? openingForm.register('warehouseId', { required: true }) : adjustForm.register('warehouseId', { required: true }))}
                >
                  <option value="">Select</option>
                  {warehouses.data?.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>{dialog === 'adjust' ? 'Quantity (+ in / − out)' : 'Quantity'}</Label>
                <Input type="number" {...(dialog === 'opening' ? openingForm.register('quantity') : adjustForm.register('quantity'))} />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setDialog(null)}>
                  Cancel
                </Button>
                <Button type="submit">Post</Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}

      {dialog === 'transfer' ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <Card className="w-full max-w-md p-6">
            <h2 className="text-lg font-semibold">Stock transfer</h2>
            <form className="mt-4 space-y-3" onSubmit={transferForm.handleSubmit((v) => transfer.mutate(v))}>
              <div>
                <Label>From</Label>
                <select className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" {...transferForm.register('fromWarehouseId', { required: true })}>
                  <option value="">Select</option>
                  {warehouses.data?.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>To</Label>
                <select className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" {...transferForm.register('toWarehouseId', { required: true })}>
                  <option value="">Select</option>
                  {warehouses.data?.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Variant</Label>
                <select className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" {...transferForm.register('variantId', { required: true })}>
                  <option value="">Select</option>
                  {variantOptions.map((row) => (
                    <option key={row.variantId} value={row.variantId}>
                      {row.sku}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Quantity</Label>
                <Input type="number" {...transferForm.register('quantity')} />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setDialog(null)}>
                  Cancel
                </Button>
                <Button type="submit">Transfer</Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
