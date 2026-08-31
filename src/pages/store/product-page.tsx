import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Heart } from 'lucide-react';
import { storeApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { useAuth } from '@/hooks/use-auth';
import { formatINR } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function StoreProductPage() {
  const { slug = '', id = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isCustomer = Boolean(user?.isCustomer && user.tenant?.slug === slug);
  const { data, isLoading, isError } = useQuery({
    queryKey: ['store-product', slug, id],
    queryFn: async () => (await storeApi.product(slug, id)).data.data,
  });
  const [variantId, setVariantId] = useState<string>();
  const selected = data?.variants.find((v) => v.id === (variantId ?? data.variants[0]?.id));

  const addCart = useMutation({
    mutationFn: () => storeApi.addCart(slug, { variantId: selected!.id, quantity: 1 }),
    onSuccess: async () => {
      toast.success('Added to bag');
      await queryClient.invalidateQueries({ queryKey: ['store-cart', slug] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
  const wish = useMutation({
    mutationFn: () => storeApi.addWishlist(slug, selected!.id),
    onSuccess: async () => {
      toast.success('Saved to wishlist');
      await queryClient.invalidateQueries({ queryKey: ['store-wishlist', slug] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  if (isLoading) return <p className="p-10 text-sm">Loading product…</p>;
  if (isError || !data) return <p className="p-10 text-sm text-red-700">Product not found.</p>;

  function requireAccount(action: () => void) {
    if (!isCustomer) {
      navigate(`/s/${slug}/login`);
      return;
    }
    action();
  }

  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-2">
      <div className="overflow-hidden rounded-[2rem] bg-[#eadfd3]">
        {data.image ? <img src={data.image} alt={data.name} className="h-[480px] w-full object-cover" /> : null}
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-[#b8860b]">{data.category?.name}</p>
        <h1 className="mt-2 font-serif text-4xl">{data.name}</h1>
        <div className="mt-3 text-xl">
          {formatINR(selected?.sellingPrice ?? data.sellingPrice)}
          {(selected?.mrp ?? data.mrp) > (selected?.sellingPrice ?? data.sellingPrice) ? (
            <span className="ml-2 text-sm text-[#8a6f63] line-through">{formatINR(selected?.mrp ?? data.mrp)}</span>
          ) : null}
        </div>
        <p className="mt-4 text-sm leading-6 text-[#6b4f45]">{data.description}</p>
        <div className="mt-6">
          <div className="text-sm font-medium">Colour / size</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {data.variants.map((variant) => (
              <button
                key={variant.id}
                className={`rounded-full border px-4 py-2 text-sm ${
                  selected?.id === variant.id ? 'border-[#9f1239] bg-white' : 'border-[#eadfd3] bg-white/50'
                }`}
                onClick={() => setVariantId(variant.id)}
              >
                {[variant.color, variant.size].filter(Boolean).join(' · ')} · {variant.availableStock} left
              </button>
            ))}
          </div>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button
            className="rounded-full bg-[#9f1239] px-6 hover:bg-[#881337]"
            disabled={!selected || selected.availableStock < 1 || addCart.isPending}
            onClick={() => requireAccount(() => addCart.mutate())}
          >
            Add to bag
          </Button>
          <Button variant="outline" className="rounded-full" onClick={() => requireAccount(() => wish.mutate())}>
            <Heart className="h-4 w-4" /> Wishlist
          </Button>
        </div>
        <Link to={`/s/${slug}/shop`} className="mt-6 inline-block text-sm text-[#9f1239]">
          Continue shopping
        </Link>
      </div>
    </main>
  );
}
