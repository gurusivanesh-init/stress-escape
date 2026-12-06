import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeading } from '@/components/ui/PageHeading';
import { useData } from '@/context/DataContext';

export function ScenariosPage() {
  const { scenarios, request, refresh, progress } = useData();
  const [scenarioList, setScenarioList] = useState<any[]>(() => scenarios?.slice(0, 5) || []);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [loadingSet, setLoadingSet] = useState(false);
  const [setCompleted, setSetCompleted] = useState(false);
  const [userAnswers, setUserAnswers] = useState<Record<number, { choice: string; feedback: string; xp: number }>>({});

  useEffect(() => {
    if (scenarios?.length && scenarioList.length === 0) {
      setScenarioList(scenarios.slice(0, 5));
    }
  }, [scenarios, scenarioList.length]);

  const scenario = scenarioList[currentIndex] || scenarioList[0];
  const currentAnswer = userAnswers[currentIndex];
  const selectedChoice = currentAnswer?.choice || null;
  const feedback = currentAnswer?.feedback || null;
  const xpEarned = currentAnswer?.xp || null;

  const fetchFreshSet = async () => {
    setLoadingSet(true);
    try {
      let freshSet: any[] = [];
      try {
        const res = await request<any[]>('/api/scenarios/set');
        if (Array.isArray(res) && res.length > 0) freshSet = res;
      } catch (err) {
        console.warn('Could not fetch /api/scenarios/set, trying bootstrap fallback', err);
      }
      if (!freshSet.length) {
        const boot = await request<any>('/api/bootstrap');
        if (boot?.scenarios?.length) freshSet = boot.scenarios.slice(0, 5);
      }
      if (freshSet.length > 0) setScenarioList(freshSet);
    } catch (err) {
      console.warn('Failed to fetch fresh set of scenarios', err);
    } finally {
      setCurrentIndex(0);
      setUserAnswers({});
      setSetCompleted(false);
      setLoadingSet(false);
    }
  };

  const handleChoice = async (choice: string) => {
    if (submitting || !scenario || userAnswers[currentIndex]) return;
    setSubmitting(true);
    try {
      const result = await request<any>('/api/scenario-completions', {
        method: 'POST',
        body: JSON.stringify({ scenarioId: scenario.id, choice }),
      });
      const fb = result?.feedback || 'You noticed the pressure and made an intentional choice to protect your focus.';
      const xp = result?.xpEarned || 15;
      setUserAnswers((prev) => ({ ...prev, [currentIndex]: { choice, feedback: fb, xp } }));
      void refresh();
    } catch (err) {
      console.warn('Scenario completion network issue, applying client recovery:', err);
      const fallbackFb =
        'You recognized the pressure trap and selected an intentional coping strategy to preserve your cognitive stamina.';
      setUserAnswers((prev) => ({ ...prev, [currentIndex]: { choice, feedback: fallbackFb, xp: 15 } }));
    } finally {
      setSubmitting(false);
    }
  };

  const nextScenario = () => {
    if (currentIndex + 1 < scenarioList.length) {
      setCurrentIndex((i) => i + 1);
    } else {
      setSetCompleted(true);
    }
  };

  if (!scenario && !loadingSet) {
    return (
      <AppShell>
        <Card className="p-8 text-center space-y-4">
          <p className="font-display text-2xl">Loading pressure scenarios…</p>
          <Button onClick={() => void fetchFreshSet()}>Load 5 Questions</Button>
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHeading
        eyebrow="Adaptive Pressure Practice"
        title="Micro Decisions Under Stress"
        description="5 scenarios per session drawn from a 50-question bank. Each login serves a new set of non-repeating questions."
        action={
          <Button
            variant="outline"
            onClick={() => void fetchFreshSet()}
            disabled={loadingSet}
            className="flex items-center gap-2 border-[hsl(var(--accent)/.4)] bg-[hsl(var(--accent)/.1)] hover:bg-[hsl(var(--accent)/.2)] cursor-pointer"
          >
            <Sparkles size={16} className="text-[hsl(var(--accent))]" />
            {loadingSet ? 'Loading New Set…' : '🔄 Load Fresh Set of 5'}
          </Button>
        }
      />

      <div className="mx-auto max-w-3xl space-y-5">
        <div className="flex items-center justify-between text-xs font-semibold text-[hsl(var(--muted-foreground))]">
          <div className="flex items-center gap-2.5">
            <span className="rounded-full bg-[hsl(var(--secondary))] px-3 py-1 text-[11px] font-bold text-[hsl(var(--foreground))]">
              Session Set: Question {Math.min(currentIndex + 1, scenarioList.length)} of {scenarioList.length || 5}
            </span>
            <div className="flex gap-1">
              {scenarioList.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all ${
                    idx === currentIndex ? 'w-6 bg-[hsl(var(--accent))]' : userAnswers[idx] ? 'w-2 bg-emerald-500' : 'w-2 bg-[hsl(var(--muted))]'
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (currentIndex > 0) {
                  setCurrentIndex((i) => i - 1);
                  setSetCompleted(false);
                }
              }}
              disabled={currentIndex === 0}
              className="rounded-lg border border-[hsl(var(--border))] px-2.5 py-1 hover:bg-[hsl(var(--muted))] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              title="Previous Question"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={() => nextScenario()}
              disabled={loadingSet}
              className="flex items-center gap-1 rounded-lg border border-[hsl(var(--border))] px-2.5 py-1 hover:bg-[hsl(var(--muted))] cursor-pointer font-medium"
              title="Next Question"
            >
              <span>{currentIndex + 1 === scenarioList.length ? 'Finish Set' : 'Next'}</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {setCompleted ? (
          <Card className="p-8 text-center space-y-5 border-emerald-500/40 bg-emerald-500/10">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
              <Sparkles size={32} />
            </div>
            <div>
              <h2 className="font-display text-3xl">Set of 5 Completed!</h2>
              <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
                You've answered all 5 scenarios in this session set. You have completed {progress.scenariosCompleted} total
                scenarios from the 50-question bank!
              </p>
            </div>
            <div className="pt-2 flex justify-center gap-3">
              <Button onClick={() => void fetchFreshSet()} disabled={loadingSet}>
                {loadingSet ? 'Loading Next Set…' : '🎯 Start Next Set of 5 Questions'}
              </Button>
            </div>
          </Card>
        ) : (
          scenario && (
            <Card className="p-6 md:p-8 relative overflow-hidden">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex rounded-full bg-[hsl(var(--secondary))] px-3 py-1 text-xs font-semibold text-[hsl(var(--foreground))]">
                  {scenario.title}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                  ⚡ Question {currentIndex + 1} of 5
                </span>
                <span className="ml-auto font-mono text-xs font-bold text-[hsl(var(--ring))]">+{scenario.xpReward || 15} XP</span>
              </div>

              <h2 className="font-display text-2xl leading-relaxed md:text-3xl text-[hsl(var(--foreground))]">{scenario.situation}</h2>

              <div className="mt-8 space-y-3">
                {(scenario.choices as string[]).map((choice, i) => (
                  <button
                    key={choice}
                    onClick={() => void handleChoice(choice)}
                    disabled={submitting || !!currentAnswer}
                    className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left text-sm transition cursor-pointer ${
                      selectedChoice === choice
                        ? 'border-[hsl(var(--ring))] bg-[hsl(var(--secondary)/.6)] font-semibold'
                        : 'border-[hsl(var(--border))] bg-[hsl(var(--card))] hover:border-[hsl(var(--ring))] hover:bg-[hsl(var(--muted))]'
                    }`}
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[hsl(var(--muted))] font-mono-app text-xs font-bold">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="flex-1 leading-relaxed">{choice}</span>
                    <ChevronRight className="ml-auto text-[hsl(var(--muted-foreground))]" size={16} />
                  </button>
                ))}
              </div>

              {feedback && (
                <div className="mt-6 rounded-2xl bg-[hsl(var(--primary))] p-6 text-[hsl(var(--primary-foreground))] shadow-md animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="inline-flex items-center gap-2 font-mono-app text-xs uppercase tracking-wider text-[hsl(var(--accent))]">
                      <Sparkles size={16} /> Cognitive Science Insight (+{xpEarned || 15} XP)
                    </span>
                    <Button
                      className="bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] text-xs py-1.5 px-3 cursor-pointer"
                      onClick={() => nextScenario()}
                    >
                      {currentIndex + 1 === scenarioList.length ? 'Finish Set (5/5) 🎉' : 'Next Question (→)'}
                    </Button>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed opacity-95">{feedback}</p>
                </div>
              )}
            </Card>
          )
        )}
      </div>
    </AppShell>
  );
}
