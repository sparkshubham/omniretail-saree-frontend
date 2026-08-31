import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { purchasesApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { Badge, Card, Label } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatINR } from '@/lib/utils';

export function PurchasesPage() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<string | null>(null);
  const suppliers = useQuery({ queryKey: ['suppliers'], queryFn: async () => (await purchasesApi.suppliers()).data.data });
  const list = useQuery({ queryKey: ['purchases'], queryFn: async () => (await purchasesApi.list()).data.data });
  const detail = useQuery({
    queryKey: ['purchase', selected],
    queryFn: async () => (await purchasesApi.get(selected as string)).data.data,
    enabled: Boolean(selected),
  });
  const supplierForm = useForm({ defaultValues: { name: '', mobile: '', email: '' } });
  const poForm = useForm({ defaultValues: { supplierId: '', variantId: '', quantity: '10', unitCost: '1800' } });

  const createSupplier = useMutation({
    mutationFn: (v: Record<string, string>) => purchasesApi.createSupplier(v),
    onSuccess: async () => {
      toast.success('Supplier added');
      await queryClient.invalidateQueries({ queryKey: ['suppliers'] });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
  const createPo = useMutation({
    mutationFn: (v: Record<string, string>) =>
      purchasesApi.create({
        supplierId: v.supplierId,
        items: [{ variantId: v.variantId, quantity: Number(v.quantity), unitCost: Number(v.unitCost) }],
      }),
    onSuccess: async () => {
      toast.success('Draft PO created');
      await queryClient.invalidateQueries({ queryKey: ['purchases'] });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold">Purchases</h1>
      <p className="text-sm text-slate-500">Suppliers, purchase orders, and goods receipts that post PURCHASE stock.</p>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-semibold">Suppliers</h2>
          <form className="mt-3 grid gap-2 sm:grid-cols-3" onSubmit={supplierForm.handleSubmit((v) => createSupplier.mutate(v))}>
            <Input placeholder="Name" {...supplierForm.register('name')} />
            <Input placeholder="Mobile" {...supplierForm.register('mobile')} />
            <Button type="submit">Add</Button>
          </form>
          <ul className="mt-4 space-y-2 text-sm">
            {suppliers.data?.map((row) => (
              <li key={row.id} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span>{row.name}</span>
                <span className="text-slate-500">{row.mobile}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">New purchase order</h2>
          <form className="mt-3 space-y-2" onSubmit={poForm.handleSubmit((v) => createPo.mutate(v))}>
            <Label>Supplier</Label>
            <select className="h-10 w-full rounded-lg border px-3 text-sm" {...poForm.register('supplierId')}>
              <option value="">Select</option>
              {suppliers.data?.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.name}
                </option>
              ))}
            </select>
            <Input placeholder="Variant ID" {...poForm.register('variantId')} />
            <div className="grid grid-cols-2 gap-2">
              <Input placeholder="Qty" {...poForm.register('quantity')} />
              <Input placeholder="Unit cost" {...poForm.register('unitCost')} />
            </div>
            <Button type="submit">Create draft</Button>
          </form>
        </Card>
      </div>
      <Card className="mt-6 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-3">PO</th>
              <th>Supplier</th>
              <th>Status</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {list.data?.map((row) => (
              <tr key={row.id} className="cursor-pointer border-t" onClick={() => setSelected(row.id)}>
                <td className="px-4 py-3 font-medium">{row.purchaseNumber}</td>
                <td>{row.supplier.name}</td>
                <td>
                  <Badge>{row.status}</Badge>
                </td>
                <td>{formatINR(row.totalAmount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      {detail.data ? (
        <Card className="mt-6 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">
              {detail.data.purchaseNumber} · {detail.data.status}
            </h2>
            <div className="flex gap-2">
              {detail.data.status === 'DRAFT' ? (
                <Button size="sm" onClick={() => purchasesApi.send(detail.data.id).then(() => queryClient.invalidateQueries())}>
                  Send
                </Button>
              ) : null}
              {detail.data.status === 'SENT' || detail.data.status === 'PARTIALLY_RECEIVED' ? (
                <Button
                  size="sm"
                  onClick={() =>
                    purchasesApi
                      .receive(
                        detail.data.id,
                        detail.data.items.map((item) => ({
                          itemId: item.id,
                          quantity: item.quantityOrdered - item.quantityReceived,
                        })),
                      )
                      .then(() => queryClient.invalidateQueries())
                  }
                >
                  Receive remaining
                </Button>
              ) : null}
            </div>
          </div>
          <ul className="mt-3 text-sm">
            {detail.data.items.map((item) => (
              <li key={item.id}>
                {item.productName} · ordered {item.quantityOrdered} · received {item.quantityReceived}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}
