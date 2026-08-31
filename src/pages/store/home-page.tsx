import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { storeApi } from '@/api/endpoints';
import { formatINR } from '@/lib/utils';

export function StoreHomePage() {
  const { slug = '' } = useParams();
  const boutique = useQuery({ queryKey: ['store', slug], queryFn: async () => (await storeApi.boutique(slug)).data.data });
  const categories = useQuery({
    queryKey: ['store-cats', slug],
    queryFn: async () => (await storeApi.categories(slug)).data.data,
  });
  const products = useQuery({
    queryKey: ['store-home-products', slug],
    queryFn: async () => (await storeApi.products(slug)).data.data,
  });

  return (
    <main>
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-2 md:items-center">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#b8860b]">Handpicked weaves</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">
            {boutique.data?.businessName ?? 'Store'}
          </h1>
          <p className="mt-4 max-w-md text-sm text-[#6b4f45]">
            Banarasi, Kanjivaram, and everyday handloom — shop the collection, save favourites, and checkout in minutes.
          </p>
          <Link
            to={`/s/${slug}/shop`}
            className="mt-6 inline-flex rounded-full bg-[#9f1239] px-6 py-3 text-sm font-medium text-white"
          >
            Shop the collection
          </Link>
        </div>
        <div className="overflow-hidden rounded-[2rem] bg-[#eadfd3]">
          <img
            src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=80"
            alt="Saree collection"
            className="h-80 w-full object-cover md:h-[420px]"
          />
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4">
        <h2 className="font-serif text-2xl">Shop by category</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {categories.data?.map((category) => (
            <Link
              key={category.id}
              to={`/s/${slug}/shop?category=${category.id}`}
              className="rounded-full border border-[#eadfd3] bg-white px-4 py-2 text-sm"
            >
              {category.name}
            </Link>
          ))}
        </div>
      </section>
      <section className="mx-auto mt-12 max-w-6xl px-4">
        <div className="flex items-end justify-between">
          <h2 className="font-serif text-2xl">Featured sarees</h2>
          <Link to={`/s/${slug}/shop`} className="text-sm text-[#9f1239]">
            View all
          </Link>
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.data?.map((product) => (
            <Link key={product.id} to={`/s/${slug}/product/${product.id}`} className="group">
              <div className="overflow-hidden rounded-3xl bg-[#eadfd3]">
                {product.image ? (
                  <img src={product.image} alt={product.name} className="h-64 w-full object-cover transition group-hover:scale-105" />
                ) : (
                  <div className="flex h-64 items-center justify-center text-sm text-[#8a6f63]">No image</div>
                )}
              </div>
              <div className="mt-3 font-medium">{product.name}</div>
              <div className="text-sm text-[#8a6f63]">
                {formatINR(product.sellingPrice)}
                {product.mrp > product.sellingPrice ? (
                  <span className="ml-2 text-xs line-through">{formatINR(product.mrp)}</span>
                ) : null}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
