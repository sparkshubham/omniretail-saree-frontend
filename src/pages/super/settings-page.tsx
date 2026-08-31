import { Card } from '@/components/ui/card';

export function SuperSettingsPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Platform settings</h1>
      <Card className="mt-6 p-5 text-sm text-slate-600">
        Global branding, billing provider keys, and feature defaults will land with later phases. JWT, encryption, and
        cookie settings are environment-driven today.
      </Card>
    </div>
  );
}
