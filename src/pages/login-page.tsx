import { useState } from 'react';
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
  email: z.string().email(),
  password: z.string().min(8),
  tenantSlug: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function LoginPage() {
  const [mode, setMode] = useState<'platform' | 'company'>('company');
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const form = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    try {
      const { data } = await authApi.login({
        email: values.email,
        password: values.password,
        tenantSlug: mode === 'company' ? values.tenantSlug : undefined,
      });
      setSession(data.data.accessToken, data.data.refreshToken, data.data.user);
      toast.success('Signed in');
      navigate(data.data.user.isSuperAdmin ? '/super' : '/app');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Login failed'));
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="text-sm font-semibold tracking-wide">OMNIRETAIL</div>
        <div>
          <h1 className="max-w-md text-4xl font-semibold leading-tight">
            One platform. Isolated companies. Shared omnichannel operations.
          </h1>
          <p className="mt-4 max-w-md text-sm text-slate-300">
            Multi-tenant ERP for products, inventory, orders, WhatsApp, marketplaces, and your own storefront.
          </p>
        </div>
        <p className="text-xs text-slate-500">Phase 1 — Foundation: auth, tenants, RBAC, subscriptions.</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-semibold">Sign in</h2>
          <p className="mt-1 text-sm text-slate-500">Use your company slug, or switch to platform owner login.</p>
          <div className="mt-6 grid grid-cols-2 rounded-lg bg-slate-100 p-1 text-sm">
            <button
              type="button"
              className={`rounded-md py-2 ${mode === 'company' ? 'bg-white font-medium shadow-sm' : 'text-slate-500'}`}
              onClick={() => setMode('company')}
            >
              Company
            </button>
            <button
              type="button"
              className={`rounded-md py-2 ${mode === 'platform' ? 'bg-white font-medium shadow-sm' : 'text-slate-500'}`}
              onClick={() => setMode('platform')}
            >
              Super Admin
            </button>
          </div>
          <form className="mt-6 space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            {mode === 'company' ? (
              <div>
                <Label htmlFor="tenantSlug">Company slug</Label>
                <Input id="tenantSlug" placeholder="ganpati" {...form.register('tenantSlug')} />
              </div>
            ) : null}
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@company.com" {...form.register('email')} />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" {...form.register('password')} />
            </div>
            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">
            New company?{' '}
            <Link to="/register" className="font-medium text-blue-600">
              Start a trial
            </Link>
            {' · '}
            <Link to="/s/ganpati" className="font-medium text-blue-600">
              Customer store
            </Link>
          </p>
          <div className="mt-8 rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
            <div>Super Admin: admin@platform.com / Admin@12345</div>
            <div>Ganpati: admin@ganpati.local / Ganpati@12345 (slug ganpati)</div>
            <div>ABC: admin@abc.local / AbcSaree@12345 (slug abc)</div>
            <div>Shopper: priya@example.com / Priya@12345 on /s/ganpati</div>
          </div>
        </div>
      </div>
    </div>
  );
}
