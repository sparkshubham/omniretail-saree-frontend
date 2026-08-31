import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { usersApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { Badge, Card, Label } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function StaffPage() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['staff'],
    queryFn: async () => (await usersApi.list()).data.data,
  });
  const roles = useQuery({
    queryKey: ['roles'],
    queryFn: async () => (await usersApi.roles()).data.data,
  });
  const form = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      mobile: '',
      password: '',
      role: 'SALES_STAFF',
    },
  });

  const create = useMutation({
    mutationFn: (values: Record<string, string>) => usersApi.create(values),
    onSuccess: async () => {
      toast.success('Staff member added');
      setOpen(false);
      form.reset();
      await queryClient.invalidateQueries({ queryKey: ['staff'] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Staff</h1>
          <p className="text-sm text-slate-500">Roles are tenant-scoped. Staff cannot see other companies.</p>
        </div>
        <Button onClick={() => setOpen(true)}>Add staff</Button>
      </div>
      <Card className="mt-6 overflow-hidden">
        {isLoading ? <p className="p-6 text-sm text-slate-500">Loading staff…</p> : null}
        {isError ? <p className="p-6 text-sm text-red-600">Could not load staff.</p> : null}
        {data ? (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium">
                    {row.firstName} {row.lastName}
                  </td>
                  <td className="px-4 py-3">{row.email}</td>
                  <td className="px-4 py-3">{row.roles.join(', ').replaceAll('_', ' ')}</td>
                  <td className="px-4 py-3">
                    <Badge tone={row.status === 'ACTIVE' ? 'green' : 'slate'}>{row.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </Card>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <Card className="w-full max-w-lg p-6">
            <h2 className="text-lg font-semibold">New staff member</h2>
            <form className="mt-4 space-y-3" onSubmit={form.handleSubmit((values) => create.mutate(values))}>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>First name</Label>
                  <Input {...form.register('firstName', { required: true })} />
                </div>
                <div>
                  <Label>Last name</Label>
                  <Input {...form.register('lastName', { required: true })} />
                </div>
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" {...form.register('email', { required: true })} />
              </div>
              <div>
                <Label>Password</Label>
                <Input type="password" {...form.register('password', { required: true })} />
              </div>
              <div>
                <Label>Role</Label>
                <select className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" {...form.register('role')}>
                  {roles.data?.map((role) => (
                    <option key={role.slug} value={role.slug}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={create.isPending}>
                  Save
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
