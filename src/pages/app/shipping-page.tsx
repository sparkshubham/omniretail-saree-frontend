import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ordersApi, shippingApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { Badge, Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatINR } from '@/lib/utils';

export function ShippingPage() {
  const queryClient = useQueryClient();
  const shipments = useQuery({ queryKey: ['shipments'], queryFn: async () => (await shippingApi.shipments()).data.data });
  const returns = useQuery({ queryKey: ['returns'], queryFn: async () => (await shippingApi.returns()).data.data });
  const ready = useQuery({
    queryKey: ['ready-ship'],
    queryFn: async () => (await ordersApi.list({ status: 'READY_TO_SHIP' })).data.data,
  });
  const confirmed = useQuery({
    queryKey: ['confirmed-ship'],
    queryFn: async () => (await ordersApi.list({ status: 'CONFIRMED' })).data.data,
  });

  const create = useMutation({
    mutationFn: (orderId: string) => shippingApi.create(orderId),
    onSuccess: async () => {
      toast.success('AWB created');
      await queryClient.invalidateQueries({ queryKey: ['shipments'] });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold">Shipping & returns</h1>
      <p className="text-sm text-slate-500">Mock courier labels, tracking, customer returns, restock, and refund.</p>
      <Card className="mt-6 p-5">
        <h2 className="font-semibold">Create shipment</h2>
        <div className="mt-3 space-y-2 text-sm">
          {[...(ready.data ?? []), ...(confirmed.data ?? [])].map((order) => (
            <div key={order.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span>
                {order.orderNumber} · {order.status} · {formatINR(order.totalAmount)}
              </span>
              <Button size="sm" onClick={() => create.mutate(order.id)}>
                Generate AWB
              </Button>
            </div>
          ))}
        </div>
      </Card>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-semibold">Shipments</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {shipments.data?.map((row) => (
              <li key={row.id} className="flex justify-between">
                <span>
                  {row.awb} · {row.order.orderNumber}
                </span>
                <span className="flex gap-2">
                  <Badge>{row.status}</Badge>
                  <button className="text-blue-600" onClick={() => shippingApi.transit(row.id).then(() => queryClient.invalidateQueries())}>
                    Transit
                  </button>
                  <button className="text-blue-600" onClick={() => shippingApi.deliver(row.id).then(() => queryClient.invalidateQueries())}>
                    Deliver
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">Returns</h2>
          <ul className="mt-3 space-y-3 text-sm">
            {returns.data?.map((row) => (
              <li key={row.id} className="rounded-lg bg-slate-50 p-3">
                <div className="flex justify-between">
                  <span>
                    {row.order.orderNumber} · {row.customer.name}
                  </span>
                  <Badge>{row.status}</Badge>
                </div>
                <p className="mt-1 text-slate-500">{row.reason}</p>
                <div className="mt-2 flex gap-2">
                  {row.status === 'REQUESTED' ? (
                    <>
                      <Button size="sm" onClick={() => shippingApi.approve(row.id).then(() => queryClient.invalidateQueries())}>
                        Approve
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => shippingApi.reject(row.id).then(() => queryClient.invalidateQueries())}>
                        Reject
                      </Button>
                    </>
                  ) : null}
                  {row.status === 'APPROVED' ? (
                    <Button size="sm" onClick={() => shippingApi.receive(row.id, true).then(() => queryClient.invalidateQueries())}>
                      Receive & restock
                    </Button>
                  ) : null}
                  {row.status === 'RECEIVED' ? (
                    <Button size="sm" onClick={() => shippingApi.refund(row.id).then(() => queryClient.invalidateQueries())}>
                      Refund
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
