import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { storeApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/card';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export function StoreLoginPage() {
  const { slug = '' } = useParams();
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const form = useForm({ resolver: zodResolver(schema) });

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-serif text-3xl">Welcome back</h1>
      <p className="mt-1 text-sm text-[#8a6f63]">Sign in to wishlist, cart, and orders.</p>
      <form
        className="mt-6 space-y-4"
        onSubmit={form.handleSubmit(async (values) => {
          try {
            const { data } = await storeApi.login(slug, values);
            setSession(data.data.accessToken, data.data.refreshToken, data.data.user);
            toast.success('Signed in');
            navigate(`/s/${slug}/account`);
          } catch (error) {
            toast.error(getErrorMessage(error, 'Login failed'));
          }
        })}
      >
        <div>
          <Label>Email</Label>
          <Input type="email" {...form.register('email')} />
        </div>
        <div>
          <Label>Password</Label>
          <Input type="password" {...form.register('password')} />
        </div>
        <Button className="w-full rounded-full bg-[#9f1239] hover:bg-[#881337]" disabled={form.formState.isSubmitting}>
          Sign in
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-[#8a6f63]">
        New here?{' '}
        <Link className="text-[#9f1239]" to={`/s/${slug}/register`}>
          Create an account
        </Link>
      </p>
      <p className="mt-4 rounded-2xl bg-white p-4 text-xs text-[#8a6f63]">Demo: priya@example.com / Priya@12345</p>
    </main>
  );
}
