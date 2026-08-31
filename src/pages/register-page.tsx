import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { authApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/card';

const schema = z.object({
  companyName: z.string().min(2),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'lowercase kebab-case'),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  mobile: z.string().min(8),
  password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, 'Include upper, lower, and a number'),
});

type FormValues = z.infer<typeof schema>;

export function RegisterPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const form = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    try {
      const { data } = await authApi.register(values);
      setSession(data.data.accessToken, data.data.refreshToken, data.data.user);
      toast.success('Company created. Trial started.');
      navigate('/app');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Registration failed'));
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center p-6">
      <h1 className="text-2xl font-semibold">Create your company</h1>
      <p className="mt-1 text-sm text-slate-500">14-day trial on the Basic plan. Data stays isolated to your tenant.</p>
      <form className="mt-8 space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <div>
          <Label>Company name</Label>
          <Input {...form.register('companyName')} placeholder="Royal Saree" />
        </div>
        <div>
          <Label>Slug (subdomain)</Label>
          <Input {...form.register('slug')} placeholder="royal-saree" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>First name</Label>
            <Input {...form.register('firstName')} />
          </div>
          <div>
            <Label>Last name</Label>
            <Input {...form.register('lastName')} />
          </div>
        </div>
        <div>
          <Label>Work email</Label>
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
        <Button className="w-full" type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? 'Creating…' : 'Start trial'}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link className="font-medium text-blue-600" to="/login">
          Sign in
        </Link>
      </p>
    </div>
  );
}
