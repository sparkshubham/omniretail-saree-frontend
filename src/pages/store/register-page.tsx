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
  name: z.string().min(2),
  email: z.string().email(),
  mobile: z.string().min(8),
  password: z
    .string()
    .min(8)
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, 'Use upper, lower, and a number'),
});

export function StoreRegisterPage() {
  const { slug = '' } = useParams();
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const form = useForm({ resolver: zodResolver(schema) });

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-serif text-3xl">Create your account</h1>
      <form
        className="mt-6 space-y-4"
        onSubmit={form.handleSubmit(async (values) => {
          try {
            const { data } = await storeApi.register(slug, values);
            setSession(data.data.accessToken, data.data.refreshToken, data.data.user);
            toast.success('Welcome');
            navigate(`/s/${slug}/account`);
          } catch (error) {
            toast.error(getErrorMessage(error, 'Could not register'));
          }
        })}
      >
        <div>
          <Label>Full name</Label>
          <Input {...form.register('name')} />
        </div>
        <div>
          <Label>Email</Label>
          <Input type="email" {...form.register('email')} />
        </div>
        <div>
          <Label>Mobile</Label>
          <Input {...form.register('mobile')} />
        </div>
        <div>
          <Label>Password</Label>
          <Input type="password" {...form.register('password')} />
        </div>
        <Button className="w-full rounded-full bg-[#9f1239] hover:bg-[#881337]" disabled={form.formState.isSubmitting}>
          Create account
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-[#8a6f63]">
        Already a customer?{' '}
        <Link className="text-[#9f1239]" to={`/s/${slug}/login`}>
          Sign in
        </Link>
      </p>
    </main>
  );
}
