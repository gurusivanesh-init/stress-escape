import { useState } from 'react';
import { useClerk } from '@clerk/react';
import { LogOut, ShieldCheck, Sun, Trash2, UserRound } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeading } from '@/components/ui/PageHeading';
import { useData } from '@/context/DataContext';

export function SettingsPage() {
  const { preferences, memory, request, refresh } = useData();
  const { signOut } = useClerk();
  const [ai, setAi] = useState(preferences.aiPersonalization);
  const [dark, setDark] = useState(preferences.theme === 'dark');
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setSavedFeedback(msg);
    setTimeout(() => setSavedFeedback(null), 3000);
  };

  const handleToggleDark = async (isDark: boolean) => {
    setDark(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    await request('/api/preferences', {
      method: 'PATCH',
      body: JSON.stringify({ ...preferences, theme: isDark ? 'dark' : 'light' }),
    });
    await refresh();
    showFeedback(isDark ? 'Dark evening mode activated' : 'Daylight mode activated');
  };

  const saveAiSettings = async () => {
    await request('/api/preferences', {
      method: 'PATCH',
      body: JSON.stringify({ ...preferences, aiPersonalization: ai }),
    });
    await refresh();
    showFeedback('AI personalization settings updated');
  };

  const clearMemory = async () => {
    await request('/api/memory', { method: 'DELETE' });
    await refresh();
    showFeedback('Persistent AI memories deleted');
  };

  const clearChat = async () => {
    await request('/api/conversations', { method: 'DELETE' });
    showFeedback('Sprouty conversation history cleared');
  };

  return (
    <AppShell>
      <PageHeading
        eyebrow="Privacy first"
        title="Settings & Privacy"
        description="Session context, memory retention, and theme preferences. You are in complete control of your data."
      />

      {savedFeedback && (
        <div className="mb-4 max-w-3xl rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          ✓ {savedFeedback}
        </div>
      )}

      <div className="max-w-3xl space-y-5">
        <Card>
          <div className="flex items-center gap-2">
            <Sun size={18} />
            <h2 className="font-display text-2xl">Appearance & Theme</h2>
          </div>
          <p className="mt-2 text-xs text-[hsl(var(--muted-foreground))]">
            Switch between light and calming evening dark mode for late-night study sessions.
          </p>
          <label className="mt-4 flex items-center justify-between rounded-xl bg-[hsl(var(--muted))] p-4 text-sm cursor-pointer">
            <span className="font-medium">Evening Dark Mode</span>
            <input
              type="checkbox"
              checked={dark}
              onChange={(e) => void handleToggleDark(e.target.checked)}
              className="h-4 w-4 rounded accent-[hsl(var(--accent))]"
            />
          </label>
        </Card>

        <Card>
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} />
            <h2 className="font-display text-2xl">AI Personalization & Memory</h2>
          </div>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
            Sprouty can use approved persistent insights (e.g. subjects causing you stress). Disabling keeps Sprouty
            strictly contextual to the active session.
          </p>

          <label className="mt-4 flex items-center justify-between rounded-xl bg-[hsl(var(--muted))] p-4 text-sm cursor-pointer">
            <span className="font-medium">Use AI personalization & memory</span>
            <input
              type="checkbox"
              checked={ai}
              onChange={(e) => setAi(e.target.checked)}
              className="h-4 w-4 rounded accent-[hsl(var(--accent))]"
            />
          </label>

          <div className="mt-5 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
              Stored Memory Items ({memory.length})
            </p>
            {memory.length ? (
              memory.map((m: any) => (
                <div key={m.id} className="flex items-center justify-between rounded-xl border border-[hsl(var(--border))] p-3 text-sm">
                  <span className="font-mono text-xs">
                    <strong>{m.key}</strong>: {m.value}
                  </span>
                  <button
                    onClick={async () => {
                      await request(`/api/memory/${m.id}`, { method: 'DELETE' });
                      await refresh();
                      showFeedback(`Deleted memory "${m.key}"`);
                    }}
                    className="p-1.5 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--destructive))] cursor-pointer rounded-lg hover:bg-[hsl(var(--muted))]"
                    title="Delete this memory"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))
            ) : (
              <p className="text-xs text-[hsl(var(--muted-foreground))] italic">No persistent memories stored.</p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-2 border-t border-[hsl(var(--border))] pt-4">
            <Button onClick={() => void saveAiSettings()}>Save AI Settings</Button>
            <Button variant="outline" onClick={() => void clearMemory()}>
              Clear Persistent Memory
            </Button>
            <Button variant="outline" onClick={() => void clearChat()}>
              Clear Sprouty Chat
            </Button>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2">
            <UserRound size={18} />
            <h2 className="font-display text-2xl">Account & Session</h2>
          </div>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
            Sign out of your active Stress Escape session on this device.
          </p>
          <div className="mt-5 border-t border-[hsl(var(--border))] pt-4">
            <Button variant="danger" onClick={() => void signOut({ redirectUrl: '/?logged_out=true' })}>
              <LogOut size={15} /> Sign Out of Stress Escape
            </Button>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
