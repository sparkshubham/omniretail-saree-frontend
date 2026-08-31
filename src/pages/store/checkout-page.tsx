import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { storeApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { formatINR } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/card';

export function StoreCheckoutPage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [addressId, setAddressId] = useState('');
  const [method, setMethod] = useState<'COD' | 'UPI' | 'CARD'>('COD');
  const cart = useQuery({ queryKey: ['store-cart', slug], queryFn: async () => (await storeApi.cart(slug)).data.data });
  const addresses = useQuery({
    queryKey: ['store-addresses', slug],
    queryFn: async () => (await storeApi.addresses(slug)).data.data,
  });
  const form = useForm({
    defaultValues: { name: '', phone: '', line1: '', city: '', state: '', pincode: '' },
  });

  const addAddress = useMutation({
    mutationFn: (values: Record<string, string>) => storeApi.addAddress(slug, { ...values, isDefault: true }),
    onSuccess: async (res) => {
      toast.success('Address saved');
      setAddressId(res.data.data.id);
      await queryClient.invalidateQueries({ queryKey: ['store-addresses', slug] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const checkout = useMutation({
    mutationFn: () =>
      storeApi.checkout(slug, {
        addressId: addressId || selected?.id || undefined,
        paymentMethod: method,
      }),
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: ['store-cart', slug] });
      const order = res.data.data;
      if (order.paymentStatus === 'PAID') {
        toast.success('Order placed');
        navigate(`/s/${slug}/orders/${order.id}`);
      } else {
        navigate(`/s/${slug}/orders/${order.id}/pay`);
      }
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const selected = addresses.data?.find((row) => row.id === addressId) ?? addresses.data?.find((row) => row.isDefault);

  return (
    <main className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-[1.2fr_0.8fr]">
      <div>
        <h1 className="font-serif text-3xl">Checkout</h1>
        <section className="mt-6 rounded-3xl bg-white p-5">
          <h2 className="font-medium">Delivery address</h2>
          <div className="mt-3 space-y-2">
            {addresses.data?.map((address) => (
              <label key={address.id} className="flex cursor-pointer gap-3 rounded-2xl border border-[#eadfd3] p-3">
                <input
                  type="radio"
                  name="address"
                  checked={(addressId || selected?.id) === address.id}
                  onChange={() => setAddressId(address.id)}
                />
                <span className="text-sm">
                  {address.line1}, {address.city}, {address.state} {address.pincode}
                </span>
              </label>
            ))}
          </div>
          <form
            className="mt-4 grid gap-3 sm:grid-cols-2"
            onSubmit={form.handleSubmit((values) => addAddress.mutate(values))}
          >
            <div className="sm:col-span-2 text-sm font-medium">New address</div>
            <div>
              <Label>Name</Label>
              <Input {...form.register('name')} />
            </div>
            <div>
              <Label>Phone</Label>
              <Input {...form.register('phone')} />
            </div>
            <div className="sm:col-span-2">
              <Label>Address</Label>
              <Input {...form.register('line1')} />
            </div>
            <div>
              <Label>City</Label>
              <Input {...form.register('city')} />
            </div>
            <div>
              <Label>State</Label>
              <Input {...form.register('state')} />
            </div>
            <div>
              <Label>Pincode</Label>
              <Input {...form.register('pincode')} />
            </div>
            <Button type="submit" variant="outline" className="rounded-full">
              Save address
            </Button>
          </form>
        </section>
        <section className="mt-6 rounded-3xl bg-white p-5">
          <h2 className="font-medium">Payment</h2>
          <div className="mt-3 grid gap-2">
            {(['COD', 'UPI', 'CARD'] as const).map((value) => (
              <label key={value} className="flex gap-3 rounded-2xl border border-[#eadfd3] p-3 text-sm">
                <input type="radio" checked={method === value} onChange={() => setMethod(value)} />
                {value === 'COD' ? 'Cash on delivery' : value === 'UPI' ? 'UPI (mock)' : 'Card (mock gateway)'}
              </label>
            ))}
          </div>
        </section>
      </div>
      <aside className="h-fit rounded-3xl bg-white p-5">
        <h2 className="font-medium">Order summary</h2>
        <div className="mt-4 space-y-2 text-sm">
          {cart.data?.items.map((item) => (
            <div key={item.id} className="flex justify-between">
              <span>
                {item.name} × {item.quantity}
              </span>
              <span>{formatINR(item.lineTotal)}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-between border-t border-[#eadfd3] pt-3 font-semibold">
          <span>Total</span>
          <span>{formatINR(cart.data?.subtotal ?? 0)}</span>
        </div>
        <Button
          className="mt-5 w-full rounded-full bg-[#9f1239] hover:bg-[#881337]"
          disabled={!cart.data?.items.length || checkout.isPending}
          onClick={() => checkout.mutate()}
        >
          {method === 'COD' ? 'Place order' : 'Continue to payment'}
        </Button>
      </aside>
    </main>
  );
}
