import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Wind, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeading } from '@/components/ui/PageHeading';
import { useData } from '@/context/DataContext';

export function WellnessPage() {
  const { wellness, request, refresh } = useData();
  const [activeActivity, setActiveActivity] = useState<any | null>(null);
  const [boxPhase, setBoxPhase] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Hold (empty)'>('Inhale');
  const [boxCountdown, setBoxCountdown] = useState(4);
  const [boxCycles, setBoxCycles] = useState(0);
  const [deskStepChecks, setDeskStepChecks] = useState([false, false, false, false, false]);
  const [reflectionHeavy, setReflectionHeavy] = useState('');
  const [reflectionAction, setReflectionAction] = useState('');
  const [completedFeedback, setCompletedFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!activeActivity || activeActivity.kind !== 'breathing') return;
    const interval = window.setInterval(() => {
      setBoxCountdown((c) => {
        if (c > 1) return c - 1;
        setBoxPhase((p) => {
          if (p === 'Inhale') return 'Hold';
          if (p === 'Hold') return 'Exhale';
          if (p === 'Exhale') return 'Hold (empty)';
          setBoxCycles((cy) => cy + 1);
          return 'Inhale';
        });
        return 4;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [activeActivity]);

  const finishActivity = async (activityId: number, feedbackMsg: string) => {
    await request('/api/wellness-completions', {
      method: 'POST',
      body: JSON.stringify({ activityId, feedbackMood: 'Reset completed' }),
    });
    await refresh();
    setCompletedFeedback(feedbackMsg);
    setActiveActivity(null);
    setBoxCycles(0);
    setDeskStepChecks([false, false, false, false, false]);
    setReflectionHeavy('');
    setReflectionAction('');
  };

  const deskSteps = [
    { title: '20-20-20 Eye Reset', desc: 'Look at something 20 feet away for 20 seconds to relax optic focus.' },
    { title: 'Hand & Wrist Release', desc: 'Interlace fingers, roll wrists in circles, and flex palms outward.' },
    { title: 'Neck & Trapezius Drop', desc: 'Slowly drop right ear to right shoulder, hold 5s, then repeat on the left.' },
    { title: 'Posture Alignment', desc: 'Plant feet flat, roll shoulders back and down, uncross your legs.' },
    { title: 'Hydration Check', desc: 'Take 3 slow sips of cool water.' },
  ];

  return (
    <AppShell>
      <PageHeading
        eyebrow="Reset Room"
        title="Calm & Grounding Center"
        description="Interactive physiological resets to regulate stress, drop cortisol, and clear brain fog."
      />

      {completedFeedback && (
        <Card className="mb-6 border-[hsl(var(--accent))] bg-[hsl(var(--accent)/.15)] p-5">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="text-[hsl(var(--accent))]" size={24} />
            <div>
              <h4 className="font-semibold text-[hsl(var(--accent-foreground))]">Reset Logged (+10 XP)</h4>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">{completedFeedback}</p>
            </div>
            <Button variant="outline" className="ml-auto text-xs" onClick={() => setCompletedFeedback(null)}>
              Dismiss
            </Button>
          </div>
        </Card>
      )}

      {activeActivity && (
        <Card className="mb-8 border-[hsl(var(--ring))] bg-[hsl(var(--card))] p-6 md:p-8 shadow-md">
          <div className="mb-6 flex items-center justify-between border-b border-[hsl(var(--border))] pb-4">
            <div>
              <p className="font-mono-app text-xs uppercase tracking-widest text-[hsl(var(--ring))]">Live Guided Session</p>
              <h3 className="font-display text-3xl">{activeActivity.title}</h3>
            </div>
            <button onClick={() => setActiveActivity(null)} className="rounded-xl border border-[hsl(var(--border))] p-2 hover:bg-[hsl(var(--muted))]">
              <X size={18} />
            </button>
          </div>

          {activeActivity.kind === 'breathing' && (
            <div className="text-center py-6">
              <div className="relative mx-auto grid h-48 w-48 place-items-center rounded-full border-4 border-[hsl(var(--accent)/.3)] bg-[hsl(var(--secondary)/.4)] transition-all duration-1000">
                <div
                  className="absolute inset-4 rounded-full bg-[hsl(var(--accent)/.2)] transition-transform duration-1000"
                  style={{ transform: boxPhase === 'Inhale' || boxPhase === 'Hold' ? 'scale(1.15)' : 'scale(0.85)' }}
                />
                <div className="relative z-10">
                  <p className="font-display text-2xl font-bold">{boxPhase}</p>
                  <p className="font-mono-app text-5xl font-bold text-[hsl(var(--ring))]">{boxCountdown}</p>
                </div>
              </div>
              <p className="mt-6 text-sm text-[hsl(var(--muted-foreground))]">
                Completed Cycles: <b className="text-[hsl(var(--foreground))]">{boxCycles}</b> (Aim for 4 cycles)
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Button onClick={() => void finishActivity(activeActivity.id, 'Box breathing complete! Your nervous system has settled.')}>
                  Complete Exercise (+10 XP)
                </Button>
                <Button variant="outline" onClick={() => setActiveActivity(null)}>
                  Exit
                </Button>
              </div>
            </div>
          )}

          {activeActivity.kind === 'movement' && (
            <div className="space-y-4">
              <p className="text-sm text-[hsl(var(--muted-foreground))]">Check off each physical reset step as you perform it:</p>
              <div className="space-y-2">
                {deskSteps.map((step, idx) => (
                  <label
                    key={idx}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                      deskStepChecks[idx]
                        ? 'border-[hsl(var(--ring))] bg-[hsl(var(--secondary)/.4)]'
                        : 'border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={deskStepChecks[idx]}
                      onChange={(e) => {
                        const next = [...deskStepChecks];
                        next[idx] = e.target.checked;
                        setDeskStepChecks(next);
                      }}
                      className="mt-1 h-4 w-4 rounded accent-[hsl(var(--accent))]"
                    />
                    <div>
                      <p className={`text-sm font-semibold ${deskStepChecks[idx] ? 'line-through opacity-70' : ''}`}>{step.title}</p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">{step.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              <div className="mt-6 flex gap-3">
                <Button
                  onClick={() => void finishActivity(activeActivity.id, 'Desk reset complete! Posture, vision, and joints refreshed.')}
                  disabled={!deskStepChecks.some(Boolean)}
                >
                  Save Completion (+10 XP)
                </Button>
                <Button variant="outline" onClick={() => setActiveActivity(null)}>
                  Exit
                </Button>
              </div>
            </div>
          )}

          {activeActivity.kind === 'reflection' && (
            <div className="space-y-4">
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                Untangle brain clutter by reducing an overwhelming task into its absolute smallest 2-minute starter action.
              </p>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                  1. What feels heavy or overwhelming right now?
                </label>
                <input
                  value={reflectionHeavy}
                  onChange={(e) => setReflectionHeavy(e.target.value)}
                  placeholder="e.g. Physics Chapter 4, 30-page assignment, study backlog"
                  className="mt-2 w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                  2. What is the single smallest 2-minute physical action you can take?
                </label>
                <input
                  value={reflectionAction}
                  onChange={(e) => setReflectionAction(e.target.value)}
                  placeholder="e.g. Open Google Doc, write the title, read 1 example problem"
                  className="mt-2 w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3 text-sm"
                />
              </div>
              <div className="mt-6 flex gap-3">
                <Button
                  onClick={() =>
                    void finishActivity(
                      activeActivity.id,
                      `Unblocked! Your next clear move is: "${reflectionAction || 'Take the first 2-minute step'}"`,
                    )
                  }
                  disabled={!reflectionHeavy.trim() && !reflectionAction.trim()}
                >
                  Commit & Earn (+10 XP)
                </Button>
                <Button variant="outline" onClick={() => setActiveActivity(null)}>
                  Exit
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      <div className="grid gap-5 md:grid-cols-3">
        {wellness.map((item: any) => (
          <Card key={item.id} className="flex flex-col justify-between p-6">
            <div>
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[hsl(var(--secondary))] text-[hsl(var(--foreground))]">
                <Wind size={20} />
              </span>
              <h3 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200 font-medium">{item.description}</p>
            </div>
            <div className="mt-6 border-t border-slate-200 dark:border-slate-800 pt-4 flex items-center justify-between">
              <span className="font-mono-app text-xs font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-500/15 px-2.5 py-1 rounded-full">
                {item.durationMinutes} min
              </span>
              <Button
                onClick={() => {
                  setActiveActivity(item);
                  setCompletedFeedback(null);
                }}
              >
                Start activity <ArrowRight size={14} />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
