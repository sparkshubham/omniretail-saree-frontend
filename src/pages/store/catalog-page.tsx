import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { storeApi } from '@/api/endpoints';
import { formatINR } from '@/lib/utils';
import { useState } from 'react';

export function StoreCatalogPage() {
  const { slug = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') ?? '');
  const categoryId = params.get('category') ?? '';
  const categories = useQuery({
    queryKey: ['store-cats', slug],
    queryFn: async () => (await storeApi.categories(slug)).data.data,
  });
  const products = useQuery({
    queryKey: ['store-products', slug, search, categoryId],
    queryFn: async () =>
      (await storeApi.products(slug, { search: search || undefined, categoryId: categoryId || undefined })).data.data,
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-serif text-3xl">The collection</h1>
      <div className="mt-6 flex flex-wrap gap-3">
        <input
          className="h-10 rounded-full border border-[#eadfd3] bg-white px-4 text-sm"
          placeholder="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="h-10 rounded-full border border-[#eadfd3] bg-white px-4 text-sm"
          value={categoryId}
          onChange={(e) => {
            const next = new URLSearchParams(params);
            if (e.target.value) next.set('category', e.target.value);
            else next.delete('category');
            setParams(next);
          }}
        >
          <option value="">All categories</option>
          {categories.data?.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.data?.map((product) => (
          <Link key={product.id} to={`/s/${slug}/product/${product.id}`} className="group">
            <div className="overflow-hidden rounded-3xl bg-[#eadfd3]">
              {product.image ? (
                <img src={product.image} alt={product.name} className="h-64 w-full object-cover transition group-hover:scale-105" />
              ) : (
                <div className="flex h-64 items-center justify-center text-sm">No image</div>
              )}
            </div>
            <div className="mt-3 font-medium">{product.name}</div>
            <div className="text-sm text-[#8a6f63]">{formatINR(product.sellingPrice)}</div>
          </Link>
        ))}
      </div>
      {!products.data?.length && !products.isLoading ? (
        <p className="mt-10 text-sm text-[#8a6f63]">No products match these filters.</p>
      ) : null}
    </main>
  );
}
