import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { catalogApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { Card, Label } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useEffect } from 'react';

const selectClass = 'h-10 w-full rounded-lg border border-slate-200 px-3 text-sm';

export function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const categories = useQuery({ queryKey: ['categories'], queryFn: async () => (await catalogApi.categories()).data.data });
  const brands = useQuery({ queryKey: ['brands'], queryFn: async () => (await catalogApi.brands()).data.data });
  const existing = useQuery({
    queryKey: ['product', id],
    queryFn: async () => (await catalogApi.product(id!)).data.data,
    enabled: isEdit,
  });
  const form = useForm({
    defaultValues: {
      name: '',
      sku: '',
      productCode: '',
      sellingPrice: '0',
      purchasePrice: '0',
      mrp: '0',
      gstRate: '5',
      hsnCode: '',
      categoryId: '',
      brandId: '',
      description: '',
      fabric: '',
      colour: '',
      pattern: '',
      work: '',
      occasion: '',
      color: '',
      size: 'Free',
      minimumStockLevel: '5',
    },
  });

  useEffect(() => {
    if (existing.data) {
      const p = existing.data;
      const attrs = p.attributes ?? {};
      form.reset({
        name: p.name,
        sku: p.sku,
        productCode: p.productCode ?? '',
        sellingPrice: String(p.sellingPrice),
        purchasePrice: String(p.purchasePrice),
        mrp: String(p.mrp),
        gstRate: String(p.gstRate),
        hsnCode: p.hsnCode ?? '',
        categoryId: p.categoryId ?? '',
        brandId: p.brandId ?? '',
        description: p.description ?? '',
        fabric: attrs.fabric ?? '',
        colour: attrs.colour ?? '',
        pattern: attrs.pattern ?? '',
        work: attrs.work ?? '',
        occasion: attrs.occasion ?? '',
        color: p.variants[0]?.color ?? '',
        size: p.variants[0]?.size ?? 'Free',
        minimumStockLevel: String(p.variants[0]?.minimumStockLevel ?? 0),
      });
    }
  }, [existing.data, form]);

  const save = useMutation({
    mutationFn: async (values: Record<string, string>) => {
      const payload = {
        name: values.name,
        sku: values.sku,
        productCode: values.productCode || undefined,
        sellingPrice: Number(values.sellingPrice),
        purchasePrice: Number(values.purchasePrice),
        mrp: Number(values.mrp || values.sellingPrice),
        gstRate: Number(values.gstRate),
        hsnCode: values.hsnCode || undefined,
        categoryId: values.categoryId || undefined,
        brandId: values.brandId || undefined,
        description: values.description || undefined,
        attributes: {
          fabric: values.fabric || undefined,
          colour: values.colour || undefined,
          pattern: values.pattern || undefined,
          work: values.work || undefined,
          occasion: values.occasion || undefined,
        },
        variants: isEdit
          ? undefined
          : [
              {
                color: values.color || undefined,
                size: values.size || undefined,
                minimumStockLevel: Number(values.minimumStockLevel || 0),
                sellingPrice: Number(values.sellingPrice),
                purchasePrice: Number(values.purchasePrice),
              },
            ],
      };
      return isEdit ? catalogApi.updateProduct(id!, payload) : catalogApi.createProduct(payload);
    },
    onSuccess: (res) => {
      toast.success(isEdit ? 'Product updated' : 'Product created');
      navigate(`/app/products/${res.data.data.id}`);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">{isEdit ? 'Edit product' : 'New product'}</h1>
      <Card className="mt-6 p-6">
        <form className="space-y-4" onSubmit={form.handleSubmit((v) => save.mutate(v))}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label>Name</Label>
              <Input {...form.register('name', { required: true })} />
            </div>
            <div>
              <Label>SKU</Label>
              <Input {...form.register('sku', { required: true })} disabled={isEdit} />
            </div>
            <div>
              <Label>Product code</Label>
              <Input {...form.register('productCode')} />
            </div>
            <div>
              <Label>Selling price</Label>
              <Input type="number" step="0.01" {...form.register('sellingPrice', { required: true })} />
            </div>
            <div>
              <Label>Purchase price</Label>
              <Input type="number" step="0.01" {...form.register('purchasePrice')} />
            </div>
            <div>
              <Label>MRP</Label>
              <Input type="number" step="0.01" {...form.register('mrp')} />
            </div>
            <div>
              <Label>GST %</Label>
              <Input type="number" step="0.01" {...form.register('gstRate')} />
            </div>
            <div>
              <Label>HSN</Label>
              <Input {...form.register('hsnCode')} />
            </div>
            <div>
              <Label>Category</Label>
              <select className={selectClass} {...form.register('categoryId')}>
                <option value="">None</option>
                {categories.data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Brand</Label>
              <select className={selectClass} {...form.register('brandId')}>
                <option value="">None</option>
                {brands.data?.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Fabric</Label>
              <Input {...form.register('fabric')} placeholder="Silk" />
            </div>
            <div>
              <Label>Colour</Label>
              <Input {...form.register('colour')} placeholder="Red" />
            </div>
            <div>
              <Label>Pattern</Label>
              <Input {...form.register('pattern')} />
            </div>
            <div>
              <Label>Work</Label>
              <Input {...form.register('work')} />
            </div>
            <div>
              <Label>Occasion</Label>
              <Input {...form.register('occasion')} />
            </div>
            {!isEdit ? (
              <>
                <div>
                  <Label>Default variant colour</Label>
                  <Input {...form.register('color')} />
                </div>
                <div>
                  <Label>Size</Label>
                  <Input {...form.register('size')} />
                </div>
                <div>
                  <Label>Min stock</Label>
                  <Input type="number" {...form.register('minimumStockLevel')} />
                </div>
              </>
            ) : null}
            <div className="sm:col-span-2">
              <Label>Description</Label>
              <textarea className="min-h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" {...form.register('description')} />
            </div>
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={save.isPending}>
              Save
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate(-1)}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
