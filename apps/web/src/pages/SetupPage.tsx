import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useData } from '@/context/DataContext';

export function SetupPage() {
  const { user, request, refresh } = useData();
  const [, setLocation] = useLocation();
  const [name, setName] = useState(user.preferredName || '');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await request('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({ preferredName: name.trim() }),
      });
      await refresh();
      setLocation('/check-in');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-[hsl(var(--background))] p-6">
      <Card className="w-full max-w-xl p-8 md:p-10 border-emerald-500/20 shadow-lg">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 font-mono-app text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
          One minute setup
        </div>
        <h1 className="mt-4 font-display text-4xl font-bold">What should we call you?</h1>
        <p className="mt-2 text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">
          Only the name you choose is used to personalize your Stress Escape companion.
        </p>
        <label className="mt-6 block text-sm font-semibold">
          Preferred name
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3 text-sm focus:border-emerald-500 focus:outline-hidden"
            placeholder="e.g. Alex"
          />
        </label>
        <Button className="mt-6 w-full" onClick={() => void save()} disabled={saving || !name.trim()}>
          {saving ? 'Saving…' : 'Next: Set Up Your State'} <ArrowRight size={16} />
        </Button>
      </Card>
    </div>
  );
}
