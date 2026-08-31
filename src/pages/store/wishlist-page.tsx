import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { storeApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { formatINR } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function StoreWishlistPage() {
  const { slug = '' } = useParams();
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['store-wishlist', slug],
    queryFn: async () => (await storeApi.wishlist(slug)).data.data,
  });
  const remove = useMutation({
    mutationFn: (variantId: string) => storeApi.removeWishlist(slug, variantId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['store-wishlist', slug] });
    },
  });
  const addCart = useMutation({
    mutationFn: (variantId: string) => storeApi.addCart(slug, { variantId, quantity: 1 }),
    onSuccess: async () => {
      toast.success('Moved to bag');
      await queryClient.invalidateQueries({ queryKey: ['store-cart', slug] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  if (isLoading) return <p className="p-10 text-sm">Loading wishlist…</p>;

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-serif text-3xl">Wishlist</h1>
      {!data?.length ? (
        <p className="mt-6 text-sm text-[#8a6f63]">
          No saved pieces yet.{' '}
          <Link className="text-[#9f1239]" to={`/s/${slug}/shop`}>
            Discover the collection
          </Link>
        </p>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((item) => (
            <div key={item.id} className="rounded-3xl bg-white p-4">
              <Link to={`/s/${slug}/product/${item.productId}`}>
                {item.image ? <img src={item.image} alt="" className="h-56 w-full rounded-2xl object-cover" /> : null}
                <div className="mt-3 font-medium">{item.name}</div>
                <div className="text-sm text-[#8a6f63]">{formatINR(item.sellingPrice)}</div>
              </Link>
              <div className="mt-3 flex gap-2">
                <Button size="sm" className="rounded-full bg-[#9f1239] hover:bg-[#881337]" onClick={() => addCart.mutate(item.variantId)}>
                  Add to bag
                </Button>
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => remove.mutate(item.variantId)}>
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
