import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { catalogApi } from '@/api/endpoints';
import { Badge, Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatINR } from '@/lib/utils';
import { useState } from 'react';

export function ProductsPage() {
  const [search, setSearch] = useState('');
  const { data, isLoading, isError } = useQuery({
    queryKey: ['products', search],
    queryFn: async () => (await catalogApi.products({ search: search || undefined })).data.data,
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Products</h1>
          <p className="text-sm text-slate-500">Catalog is tenant-scoped. Stock lives on variants, not a single product field.</p>
        </div>
        <Link to="/app/products/new">
          <Button>Add product</Button>
        </Link>
      </div>
      <Input className="mt-6 max-w-sm" placeholder="Search name or SKU" value={search} onChange={(e) => setSearch(e.target.value)} />
      <Card className="mt-4 overflow-hidden">
        {isLoading ? <p className="p-6 text-sm text-slate-500">Loading products…</p> : null}
        {isError ? <p className="p-6 text-sm text-red-600">Could not load products.</p> : null}
        {data?.length === 0 ? <p className="p-6 text-sm text-slate-500">No products yet.</p> : null}
        {data && data.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">SKU</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Available</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <Link className="font-medium text-blue-700" to={`/app/products/${row.id}`}>
                      {row.name}
                    </Link>
                    <div className="text-xs text-slate-500">
                      {row.category?.name ?? 'Uncategorised'} · {row.variantCount} variants
                    </div>
                  </td>
                  <td className="px-4 py-3">{row.sku}</td>
                  <td className="px-4 py-3">{formatINR(row.sellingPrice)}</td>
                  <td className="px-4 py-3">
                    {row.availableStock}
                    {row.availableStock <= 5 ? (
                      <span className="ml-2 text-xs text-amber-700">low</span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={row.status === 'ACTIVE' ? 'green' : 'slate'}>{row.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </Card>
    </div>
  );
}
