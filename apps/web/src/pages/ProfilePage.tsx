import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeading } from '@/components/ui/PageHeading';
import { useData } from '@/context/DataContext';

export function ProfilePage() {
  const { user, preferences, request, refresh } = useData();
  const [name, setName] = useState(user.preferredName || '');
  const [study, setStudy] = useState(preferences.studyDuration);
  const [breakType, setBreakType] = useState(preferences.breakType);
  const [musicPref, setMusicPref] = useState(preferences.musicPreference || 'ambient');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await request('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({ preferredName: name.trim() }),
      });
      await request('/api/preferences', {
        method: 'PATCH',
        body: JSON.stringify({
          studyDuration: study,
          breakType,
          musicPreference: musicPref,
          aiPersonalization: preferences.aiPersonalization,
          notifications: preferences.notifications,
          theme: preferences.theme,
        }),
      });
      await refresh();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <PageHeading
        eyebrow="Your adaptive profile"
        title={name ? `${name}'s Profile` : 'Your Profile'}
        description="Only the information you choose is used to personalize your space."
      />
      <Card className="max-w-2xl space-y-5">
        <div>
          <label className="block text-sm font-bold text-slate-800 dark:text-slate-100">Preferred Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Alex"
            className="mt-2 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-900 dark:text-white font-medium shadow-2xs placeholder:text-slate-400"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-800 dark:text-slate-100">
            Default Study Session Duration{' '}
            <span className="font-mono-app text-emerald-600 dark:text-emerald-400 font-bold">{study} min</span>
          </label>
          <input
            type="range"
            min="10"
            max="90"
            step="5"
            value={study}
            onChange={(e) => setStudy(Number(e.target.value))}
            className="mt-3 w-full accent-emerald-600"
          />
          <div className="mt-1 flex justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            <span>10 min (Micro-sprints)</span>
            <span>25 min (Pomodoro)</span>
            <span>90 min (Deep Work)</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-800 dark:text-slate-100">Preferred Break Style</label>
          <select
            value={breakType}
            onChange={(e) => setBreakType(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-900 dark:text-white font-medium shadow-2xs"
          >
            <option value="choice">Always let me choose (Recommended)</option>
            <option value="music">Music Escape</option>
            <option value="wellness">Wellness & Grounding</option>
            <option value="movement">Movement & Stretch</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-800 dark:text-slate-100">Preferred Audio Mood</label>
          <select
            value={musicPref}
            onChange={(e) => setMusicPref(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-900 dark:text-white font-medium shadow-2xs"
          >
            <option value="ambient">Ambient & Lofi (Calm focus)</option>
            <option value="classical">Classical & Instrumental</option>
            <option value="binaural">Binaural Beats & Alpha Waves</option>
            <option value="nature">Nature & Rain Sounds</option>
          </select>
        </div>

        <div className="pt-3 flex items-center gap-3">
          <Button onClick={() => void save()} disabled={saving || !name.trim()}>
            {saving ? 'Saving…' : 'Save Preferences'}
          </Button>
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 size={15} /> Preferences saved!
            </span>
          )}
        </div>
      </Card>
    </AppShell>
  );
}
