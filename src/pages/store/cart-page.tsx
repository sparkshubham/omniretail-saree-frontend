import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { storeApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { formatINR } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function StoreCartPage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['store-cart', slug],
    queryFn: async () => (await storeApi.cart(slug)).data.data,
  });
  const update = useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) => storeApi.updateCart(slug, id, quantity),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['store-cart', slug] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  if (isLoading) return <p className="p-10 text-sm">Loading bag…</p>;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-serif text-3xl">Your bag</h1>
      {!data?.items.length ? (
        <p className="mt-6 text-sm text-[#8a6f63]">
          Your bag is empty.{' '}
          <Link className="text-[#9f1239]" to={`/s/${slug}/shop`}>
            Browse the collection
          </Link>
        </p>
      ) : (
        <div className="mt-6 space-y-4">
          {data.items.map((item) => (
            <div key={item.id} className="flex gap-4 rounded-2xl bg-white p-4">
              {item.image ? <img src={item.image} alt="" className="h-24 w-20 rounded-xl object-cover" /> : null}
              <div className="flex-1">
                <div className="font-medium">{item.name}</div>
                <div className="text-sm text-[#8a6f63]">
                  {[item.color, item.size].filter(Boolean).join(' · ')} · {formatINR(item.unitPrice)}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <button className="h-8 w-8 rounded-full border" onClick={() => update.mutate({ id: item.id, quantity: item.quantity - 1 })}>
                    −
                  </button>
                  <span>{item.quantity}</span>
                  <button className="h-8 w-8 rounded-full border" onClick={() => update.mutate({ id: item.id, quantity: item.quantity + 1 })}>
                    +
                  </button>
                  <button className="ml-3 text-xs text-red-700" onClick={() => update.mutate({ id: item.id, quantity: 0 })}>
                    Remove
                  </button>
                </div>
              </div>
              <div className="font-medium">{formatINR(item.lineTotal)}</div>
            </div>
          ))}
          <div className="flex items-center justify-between rounded-2xl bg-white p-5">
            <div>
              <div className="text-sm text-[#8a6f63]">Subtotal</div>
              <div className="text-xl font-semibold">{formatINR(data.subtotal)}</div>
            </div>
            <Button className="rounded-full bg-[#9f1239] hover:bg-[#881337]" onClick={() => navigate(`/s/${slug}/checkout`)}>
              Checkout
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}
