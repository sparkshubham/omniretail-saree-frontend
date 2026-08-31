import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { customersApi, inventoryApi, ordersApi, warehousesApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { Card, Label } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useEffect, useMemo } from 'react';

const selectClass = 'h-10 w-full rounded-lg border border-slate-200 px-3 text-sm';

type FormValues = {
  customerId: string;
  warehouseId: string;
  source: string;
  paymentMethod: string;
  collectPayment: boolean;
  notes: string;
  items: Array<{ variantId: string; quantity: number }>;
};

export function OrderCreatePage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const customers = useQuery({
    queryKey: ['customers'],
    queryFn: async () => (await customersApi.list()).data.data,
  });
  const warehouses = useQuery({
    queryKey: ['warehouses'],
    queryFn: async () => (await warehousesApi.list()).data.data,
  });
  const inventory = useQuery({
    queryKey: ['inventory'],
    queryFn: async () => (await inventoryApi.list()).data.data,
  });

  const form = useForm<FormValues>({
    defaultValues: {
      customerId: params.get('customerId') ?? '',
      warehouseId: '',
      source: 'MANUAL',
      paymentMethod: 'CASH',
      collectPayment: true,
      notes: '',
      items: [{ variantId: '', quantity: 1 }],
    },
  });
  const lines = useFieldArray({ control: form.control, name: 'items' });
  const collectPayment = form.watch('collectPayment');
  const warehouseId = form.watch('warehouseId');

  const skuOptions = useMemo(() => {
    const rows = inventory.data ?? [];
    const filtered = warehouseId ? rows.filter((row) => row.warehouseId === warehouseId) : rows;
    const unique = new Map(filtered.map((row) => [row.variantId, row]));
    return [...unique.values()];
  }, [inventory.data, warehouseId]);

  useEffect(() => {
    const fallback = warehouses.data?.find((w) => w.isDefault)?.id ?? warehouses.data?.[0]?.id;
    if (fallback && !form.getValues('warehouseId')) {
      form.setValue('warehouseId', fallback);
    }
  }, [warehouses.data, form]);

  const create = useMutation({
    mutationFn: (values: FormValues) =>
      ordersApi.create({
        customerId: values.customerId,
        warehouseId: values.warehouseId || undefined,
        source: values.source,
        paymentMethod: values.paymentMethod,
        collectPayment: values.collectPayment,
        notes: values.notes || undefined,
        items: values.items
          .filter((item) => item.variantId)
          .map((item) => ({ variantId: item.variantId, quantity: Number(item.quantity) })),
      }),
    onSuccess: (res) => {
      toast.success('Order created');
      navigate(`/app/orders/${res.data.data.id}`);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/app/orders" className="text-sm text-blue-700">
        ← Orders
      </Link>
      <h1 className="mt-2 text-2xl font-semibold">New order</h1>
      <p className="text-sm text-slate-500">
        Stock is reserved on create. Cash and COD confirm and post SALE immediately.
      </p>
      <form className="mt-6 space-y-4" onSubmit={form.handleSubmit((v) => create.mutate(v))}>
        <Card className="space-y-4 p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label>Customer</Label>
              <select className={selectClass} {...form.register('customerId', { required: true })}>
                <option value="">Select customer</option>
                {customers.data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} · {c.mobile}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Warehouse</Label>
              <select className={selectClass} {...form.register('warehouseId')}>
                {warehouses.data?.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Channel</Label>
              <select className={selectClass} {...form.register('source')}>
                <option value="MANUAL">Manual</option>
                <option value="WHATSAPP">WhatsApp</option>
                <option value="WEBSITE">Website</option>
                <option value="AMAZON">Amazon</option>
                <option value="FLIPKART">Flipkart</option>
              </select>
            </div>
            <div>
              <Label>Payment method</Label>
              <select className={selectClass} {...form.register('paymentMethod')}>
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="COD">COD</option>
                <option value="CARD">Card</option>
                <option value="RAZORPAY">Razorpay (mock)</option>
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...form.register('collectPayment')} />
            Collect payment now {collectPayment ? '(confirms + SALE)' : '(reserve only)'}
          </label>
          <div>
            <Label>Notes</Label>
            <Input {...form.register('notes')} />
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Items</h2>
            <Button type="button" variant="outline" size="sm" onClick={() => lines.append({ variantId: '', quantity: 1 })}>
              Add line
            </Button>
          </div>
          <div className="mt-4 space-y-3">
            {lines.fields.map((field, index) => {
              const variantId = form.watch(`items.${index}.variantId`);
              const stock = skuOptions.find((row) => row.variantId === variantId);
              return (
                <div key={field.id} className="grid gap-2 md:grid-cols-[1fr_120px_auto]">
                  <select className={selectClass} {...form.register(`items.${index}.variantId`, { required: true })}>
                    <option value="">Select SKU</option>
                    {skuOptions.map((row) => (
                      <option key={row.variantId} value={row.variantId}>
                        {row.productName} · {row.sku} ({row.availableStock} avail)
                      </option>
                    ))}
                  </select>
                  <Input type="number" min={1} {...form.register(`items.${index}.quantity`, { valueAsNumber: true })} />
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    {stock ? `${stock.availableStock} available` : null}
                    {lines.fields.length > 1 ? (
                      <Button type="button" variant="ghost" size="sm" onClick={() => lines.remove(index)}>
                        Remove
                      </Button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => navigate('/app/orders')}>
            Cancel
          </Button>
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? 'Creating…' : 'Create order'}
          </Button>
        </div>
      </form>
    </div>
  );
}
