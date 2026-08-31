import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { marketplaceApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { Badge, Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';

export function MarketplacesPage() {
  const queryClient = useQueryClient();
  const [sku, setSku] = useState('AMZ-BAN-RED');
  const [variantId, setVariantId] = useState('');
  const accounts = useQuery({ queryKey: ['mkt'], queryFn: async () => (await marketplaceApi.list()).data.data });
  const listings = useQuery({
    queryKey: ['mkt-listings'],
    queryFn: async () => (await marketplaceApi.listings('AMAZON')).data.data,
  });
  const connect = useMutation({
    mutationFn: () => marketplaceApi.connect('amazon', { sellerId: 'GANPATI-AMZ', apiKey: 'mock-key' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mkt'] }),
  });
  const map = useMutation({
    mutationFn: () => marketplaceApi.mapListing('AMAZON', { variantId, externalSku: sku }),
    onSuccess: () => {
      toast.success('Listing mapped');
      void queryClient.invalidateQueries({ queryKey: ['mkt-listings'] });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
  const importOrder = useMutation({
    mutationFn: () =>
      marketplaceApi.importOrder('amazon', {
        externalOrderId: `AMZ-${Date.now().toString().slice(-6)}`,
        customerName: 'Amazon Buyer',
        customerMobile: '9000000099',
        items: [{ externalSku: sku, quantity: 1 }],
      }),
    onSuccess: () => toast.success('Marketplace order imported'),
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold">Marketplaces</h1>
      <p className="text-sm text-slate-500">Connect Amazon / Flipkart, map SKUs, and import orders idempotently.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {accounts.data?.map((row) => (
          <Card key={row.id} className="p-5">
            <div className="flex items-center justify-between">
              <div className="font-semibold">{row.platform}</div>
              <Badge tone={row.status === 'CONNECTED' ? 'green' : 'amber'}>{row.status}</Badge>
            </div>
            <div className="mt-2 text-sm text-slate-500">
              {row.listingCount} listings · {row.orderCount} imported orders
            </div>
          </Card>
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        <Button onClick={() => connect.mutate()}>Connect Amazon (mock)</Button>
        <Button variant="outline" onClick={() => marketplaceApi.connect('flipkart', { sellerId: 'GANPATI-FK' })}>
          Connect Flipkart
        </Button>
      </div>
      <Card className="mt-6 p-5">
        <h2 className="font-semibold">Map listing / import</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Input className="max-w-xs" placeholder="External SKU" value={sku} onChange={(e) => setSku(e.target.value)} />
          <Input className="max-w-xs" placeholder="Internal variant ID" value={variantId} onChange={(e) => setVariantId(e.target.value)} />
          <Button onClick={() => map.mutate()} disabled={!variantId}>
            Map
          </Button>
          <Button variant="outline" onClick={() => importOrder.mutate()}>
            Import sample order
          </Button>
        </div>
        <ul className="mt-4 text-sm">
          {listings.data?.map((row) => (
            <li key={row.id}>
              {row.externalSku} → {row.sku} ({row.productName})
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
