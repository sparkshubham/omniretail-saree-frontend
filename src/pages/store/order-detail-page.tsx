import { useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { storeApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { formatINR } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function StoreOrderDetailPage() {
  const { slug = '', id = '' } = useParams();
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['store-order', slug, id],
    queryFn: async () => (await storeApi.order(slug, id)).data.data,
  });
  const pay = useMutation({
    mutationFn: async () => {
      const session = await storeApi.pay(slug, id);
      const providerPaymentId = session.data.data.providerPaymentId;
      return storeApi.verify(slug, id, providerPaymentId);
    },
    onSuccess: async () => {
      toast.success('Payment successful');
      await queryClient.invalidateQueries({ queryKey: ['store-order', slug, id] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
  const ret = useMutation({
    mutationFn: () => storeApi.requestReturn(slug, id, 'Size / look not as expected'),
    onSuccess: async () => {
      toast.success('Return requested');
      await queryClient.invalidateQueries({ queryKey: ['store-order', slug, id] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  if (isLoading || !data) return <p className="p-10 text-sm">Loading order…</p>;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-3xl">{data.orderNumber}</h1>
      <p className="mt-1 text-sm text-[#8a6f63]">
        {data.status.replaceAll('_', ' ')} · {data.paymentStatus} · {data.paymentMethod}
      </p>
      <div className="mt-6 space-y-3 rounded-3xl bg-white p-5">
        {data.items.map((item) => (
          <div key={item.id} className="flex justify-between text-sm">
            <span>
              {item.productName} × {item.quantity}
            </span>
            <span>{formatINR(item.total)}</span>
          </div>
        ))}
        <div className="flex justify-between border-t border-[#eadfd3] pt-3 font-semibold">
          <span>Total</span>
          <span>{formatINR(data.totalAmount)}</span>
        </div>
      </div>
      {data.shipments?.length ? (
        <div className="mt-4 rounded-3xl bg-white p-5 text-sm">
          <div className="font-medium">Tracking</div>
          {data.shipments.map((shipment) => (
            <div key={shipment.id} className="mt-2 text-[#8a6f63]">
              AWB {shipment.awb} · {shipment.status}
            </div>
          ))}
        </div>
      ) : null}
      <div className="mt-6 flex flex-wrap gap-3">
        {data.paymentStatus === 'PENDING' ? (
          <Button className="rounded-full bg-[#9f1239] hover:bg-[#881337]" onClick={() => pay.mutate()} disabled={pay.isPending}>
            Pay now (mock)
          </Button>
        ) : null}
        {data.status === 'DELIVERED' || data.status === 'SHIPPED' ? (
          <Button variant="outline" className="rounded-full" onClick={() => ret.mutate()} disabled={ret.isPending}>
            Request return
          </Button>
        ) : null}
      </div>
    </main>
  );
}

export function StorePaymentPage() {
  return <StoreOrderDetailPage />;
}
