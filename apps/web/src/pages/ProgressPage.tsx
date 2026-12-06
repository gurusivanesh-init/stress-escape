import { Award, Flame, TimerReset } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { PageHeading } from '@/components/ui/PageHeading';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useData } from '@/context/DataContext';

export function ProgressPage() {
  const { progress, achievements } = useData();
  const level = Math.floor(progress.totalXp / 100) + 1;
  const intoLevel = progress.totalXp % 100;

  return (
    <AppShell>
      <PageHeading
        eyebrow="Your evidence"
        title="Progress"
        description="A record of showing up, not a ranking against other students."
      />
      <div className="grid gap-5 md:grid-cols-3">
        <Card className="relative overflow-hidden bg-gradient-to-br from-[#0e684a] via-[#0b593f] to-[#073f2c] text-white shadow-xl shadow-teal-950/20 border border-emerald-400/30 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono-app text-xs uppercase font-bold tracking-wider text-emerald-200">Level</span>
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 font-mono-app text-xs font-bold text-amber-200 shadow-2xs">
                {intoLevel}% XP
              </span>
            </div>
            <p className="mt-2 font-display text-6xl font-extrabold text-white">{level}</p>
          </div>
          <div className="mt-4">
            <ProgressBar value={intoLevel} variant="golden" />
            <div className="mt-2.5 flex items-center justify-between text-xs font-medium text-emerald-100/90">
              <span>{intoLevel} / 100 XP to next level</span>
              <span className="text-amber-200 font-bold">+{100 - intoLevel} XP needed</span>
            </div>
          </div>
        </Card>

        <Card className="p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-mono-app text-xs uppercase font-bold tracking-wider text-[hsl(var(--muted-foreground))]">
              Current Streak
            </span>
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-amber-500/15 text-amber-600">
              <Flame size={18} />
            </span>
          </div>
          <p className="mt-3 font-display text-5xl font-bold">{progress.currentStreak}</p>
          <p className="mt-3 text-sm text-[hsl(var(--muted-foreground))]">day streak · momentum active</p>
        </Card>

        <Card className="p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-mono-app text-xs uppercase font-bold tracking-wider text-[hsl(var(--muted-foreground))]">
              Focus Time
            </span>
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-sky-500/15 text-sky-600">
              <TimerReset size={18} />
            </span>
          </div>
          <p className="mt-3 font-display text-5xl font-bold">{progress.studyMinutes}</p>
          <p className="mt-3 text-sm text-[hsl(var(--muted-foreground))]">focus minutes logged</p>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="font-display text-3xl font-bold">Activity</h2>
          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <span>Tasks completed</span>
              <b>{progress.tasksCompleted}</b>
            </div>
            <div className="flex justify-between">
              <span>Wellness resets</span>
              <b>{progress.wellnessCompleted}</b>
            </div>
            <div className="flex justify-between">
              <span>Pressure scenarios</span>
              <b>{progress.scenariosCompleted}</b>
            </div>
          </div>
        </Card>
        <Card>
          <h2 className="font-display text-3xl font-bold">Achievements</h2>
          {achievements.length ? (
            <div className="mt-5 space-y-3">
              {achievements.map((a: any) => (
                <div key={a.id} className="flex gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[hsl(var(--accent)/.25)] text-amber-600">
                    <Award size={16} />
                  </span>
                  <div>
                    <p className="font-semibold">{a.title}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">{a.description}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-[hsl(var(--muted-foreground))]">
              Your first achievement will appear after meaningful activity.
            </p>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
