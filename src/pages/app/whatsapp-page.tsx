import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { whatsappApi } from '@/api/endpoints';
import { getErrorMessage } from '@/api/client';
import { Badge, Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function WhatsAppPage() {
  const queryClient = useQueryClient();
  const [threadId, setThreadId] = useState<string | null>(null);
  const [body, setBody] = useState('');
  const status = useQuery({ queryKey: ['wa-status'], queryFn: async () => (await whatsappApi.status()).data.data });
  const threads = useQuery({ queryKey: ['wa-threads'], queryFn: async () => (await whatsappApi.threads()).data.data });
  const thread = useQuery({
    queryKey: ['wa-thread', threadId],
    queryFn: async () => (await whatsappApi.thread(threadId as string)).data.data,
    enabled: Boolean(threadId),
  });
  const connect = useMutation({
    mutationFn: () => whatsappApi.connect({ phoneNumber: '9876543210', accessToken: 'mock-token' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wa-status'] }),
  });
  const send = useMutation({
    mutationFn: () => whatsappApi.send(threadId as string, body),
    onSuccess: async () => {
      setBody('');
      await queryClient.invalidateQueries({ queryKey: ['wa-thread', threadId] });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
  const simulate = useMutation({
    mutationFn: () => whatsappApi.simulate({ phone: '9000000001', body: 'Do you have Banarasi in blue?' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wa-threads'] }),
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold">WhatsApp inbox</h1>
      <p className="text-sm text-slate-500">Mock provider — credentials are encrypted and never returned.</p>
      <div className="mt-4 flex items-center gap-3">
        <Badge tone={status.data?.connected ? 'green' : 'amber'}>{status.data?.status ?? 'DISCONNECTED'}</Badge>
        <Button size="sm" onClick={() => connect.mutate()}>
          Connect mock number
        </Button>
        <Button size="sm" variant="outline" onClick={() => simulate.mutate()}>
          Simulate inbound
        </Button>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card className="p-3">
          {threads.data?.map((row) => (
            <button
              key={row.id}
              className="mb-1 w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50"
              onClick={() => setThreadId(row.id)}
            >
              <div className="font-medium">{row.phone}</div>
              <div className="truncate text-xs text-slate-500">{row.lastMessage}</div>
            </button>
          ))}
        </Card>
        <Card className="flex min-h-[360px] flex-col p-4">
          {thread.data ? (
            <>
              <div className="flex-1 space-y-2 overflow-auto">
                {thread.data.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                      msg.direction === 'OUTBOUND' ? 'ml-auto bg-blue-600 text-white' : 'bg-slate-100'
                    }`}
                  >
                    {msg.body}
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <Input value={body} onChange={(e) => setBody(e.target.value)} placeholder="Reply" />
                <Button onClick={() => send.mutate()} disabled={!body}>
                  Send
                </Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500">Select a conversation</p>
          )}
        </Card>
      </div>
    </div>
  );
}
