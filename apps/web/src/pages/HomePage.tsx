import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Award, Check, Flame, Headphones, Repeat, Target, TimerReset } from 'lucide-react';
import { useLocation } from 'wouter';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeading } from '@/components/ui/PageHeading';
import { useData, type Task } from '@/context/DataContext';

export function HomePage() {
  const { user, progress, tasks, exams, checkIns, recommendation, loadRecommendation, refresh, request } = useData();
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const name = user.preferredName || 'there';
  const openTasksList = tasks.filter((t) => t.status !== 'done');
  const activeStoredId =
    typeof window !== 'undefined' ? Number(localStorage.getItem('stress_escape_active_exam_id') || 0) : 0;
  const activeExams = exams.filter((e) => e.topics.length === 0 || e.topics.some((t) => !t.completed));
  const activeExam =
    (activeStoredId ? activeExams.find((e) => e.id === activeStoredId) : null) ||
    recommendation?.exam ||
    activeExams[0] ||
    null;

  const latestCheckIn = checkIns[0] || null;
  const activeActivity = latestCheckIn?.activity || (activeExam ? 'Exam Preparation' : 'General Study');
  const currentMood = latestCheckIn?.mood || 'Okay';
  const targetMinutes = latestCheckIn?.availableMinutes || 45;
  const isBreak = activeActivity === 'Taking a Break';

  const moodEmojis: Record<string, string> = {
    Calm: '😌',
    Okay: '🙂',
    Tired: '🥱',
    Stressed: '😰',
    Overwhelmed: '🤯',
  };
  const moodEmoji = moodEmojis[currentMood] || '🌱';

  const activityEmojis: Record<string, string> = {
    'Exam Preparation': '🎯',
    Assignment: '📝',
    Project: '💻',
    'General Study': '📚',
    'Taking a Break': '🌿',
  };
  const activityEmoji = activityEmojis[activeActivity] || '🎯';

  const sproutyQuote = useMemo(() => {
    if (isBreak) {
      return ['Overwhelmed', 'Stressed'].includes(currentMood)
        ? 'Deep breath, friend. Honor your rest now so your focus returns bright later 🌱'
        : 'Recharge your mind with a calming game or a quiet stroll through my garden! 🌱';
    }
    if (activeActivity === 'Exam Preparation') {
      return ['Overwhelmed', 'Stressed'].includes(currentMood)
        ? 'One concept at a time. A steady 25m sprint beats cramming all night! 🌱'
        : 'High-yield exam revision mode engaged! Let’s master your remaining syllabus topics 🌱';
    }
    if (activeActivity === 'Assignment') {
      return 'Single-tasking superpower activated! Tackle your problem sets step by step 🌱';
    }
    if (activeActivity === 'Project') {
      return 'Get into that builder groove! Celebrate every small feature milestone 🌱';
    }
    return 'Small consistent reviews build permanent recall. Let’s do this! 🌱';
  }, [activeActivity, currentMood, isBreak]);

  useEffect(() => {
    void loadRecommendation();
    void refresh();
  }, []);

  const start = async () => {
    if (isBreak) {
      setLocation('/games');
      return;
    }
    if (!recommendation?.topic && activeActivity === 'Exam Preparation') {
      setLocation('/exam-mode');
      return;
    }
    setLoading(true);
    await loadRecommendation(activeExam?.id);
    setLoading(false);
    setLocation('/study');
  };

  const toggleTask = async (task: Task) => {
    await request(`/api/tasks/${task.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: task.status === 'done' ? 'todo' : 'done' }),
    });
    await refresh();
  };

  return (
    <AppShell>
      <PageHeading
        eyebrow="Adaptive Student Workspace"
        title={`Good to see you, ${name}.`}
        description="Your dashboard is dynamically shaped around your latest check-in intent, mood, and available time."
        action={
          <Button onClick={() => setLocation('/check-in')}>
            Check in <ArrowRight size={16} />
          </Button>
        }
      />

      <div className="relative overflow-hidden rounded-2xl border border-emerald-500/25 bg-gradient-to-r from-emerald-500/12 via-teal-500/8 to-sky-500/5 p-4 sm:p-5 backdrop-blur-md shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/90 dark:bg-slate-900/90 shadow-md text-2xl border border-emerald-500/20">
              {activityEmoji}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-app text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  Customized for
                </span>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono-app text-[11px] font-bold text-emerald-900 dark:text-emerald-200">
                  {targetMinutes}m focus block
                </span>
                <span className="rounded-full bg-teal-500/15 px-2.5 py-0.5 text-xs font-semibold text-teal-800 dark:text-teal-200">
                  Feeling {currentMood} {moodEmoji}
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-[hsl(var(--foreground))] mt-0.5">{activeActivity} Mode</h3>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <div className="hidden lg:flex items-center gap-2 text-xs font-medium text-emerald-900 dark:text-emerald-200 bg-white/80 dark:bg-slate-900/80 px-3.5 py-2 rounded-xl border border-emerald-500/25 shadow-xs max-w-sm">
              <span className="text-base select-none">🌱</span>
              <span className="italic leading-snug">"{sproutyQuote}"</span>
            </div>

            <Button
              variant="outline"
              onClick={() => setLocation('/check-in')}
              className="text-xs py-2 px-3.5 rounded-xl border-emerald-500/35 hover:bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 font-bold cursor-pointer transition whitespace-nowrap"
            >
              <Repeat size={13} className="mr-1.5 inline" /> Adjust Check-in
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_.7fr]">
        <Card className="relative overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/90 dark:border-white/15 shadow-xl shadow-teal-500/5 p-6 sm:p-8">
          <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-gradient-to-bl from-teal-400/20 via-sky-400/20 to-transparent blur-2xl" />

          <div className="relative z-10 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                  <Target size={15} />
                </span>
                <p className="font-mono-app text-[11px] font-bold uppercase tracking-widest text-emerald-800 dark:text-emerald-300">
                  {isBreak
                    ? 'Recommended Rest Action'
                    : activeActivity === 'Assignment'
                    ? 'Recommended Assignment Action'
                    : activeActivity === 'Project'
                    ? 'Recommended Project Action'
                    : activeActivity === 'General Study'
                    ? 'Recommended Study Action'
                    : 'Recommended Exam Action'}
                </p>
              </div>

              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl text-slate-900 dark:text-white">
                {isBreak ? (
                  'Mindful Decompression & Rest'
                ) : activeActivity === 'Assignment' ? (
                  openTasksList[0]?.title || 'Complete Assignment Problem Set'
                ) : activeActivity === 'Project' ? (
                  openTasksList[0] ? `Build: ${openTasksList[0].title}` : 'Deep Project Sprint & Feature Build'
                ) : activeActivity === 'General Study' ? (
                  recommendation?.topic?.name || 'Concept Review & Active Recall'
                ) : (
                  recommendation?.topic?.name ||
                  (recommendation?.reason
                    ? `🎉 ${recommendation.reason}`
                    : '🎉 All exam syllabi completed! Take a well-earned break or plan a new subject.')
                )}
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 font-medium">
                {isBreak
                  ? 'Your energy check-in noted you need recovery. Honor your energy level before pushing into deep study.'
                  : activeActivity === 'Assignment'
                  ? `${targetMinutes} min dedicated sprint · Distraction-free problem solving & draft execution.`
                  : activeActivity === 'Project'
                  ? `${targetMinutes} min uninterrupted flow · Feature milestones & code output.`
                  : activeActivity === 'General Study'
                  ? `${targetMinutes} min balanced study · Flashcards, lecture notes & concept syntheses.`
                  : recommendation?.topic
                  ? `${targetMinutes} min focus · ${recommendation.breakMinutes} min ${recommendation.breakType} break`
                  : 'All current exam syllabi are completed. Ready to set your next goal.'}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {isBreak ? (
                <>
                  <Button
                    onClick={() => setLocation('/games')}
                    className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold px-6 py-2.5 rounded-xl shadow-md shadow-emerald-600/25 border-0 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                  >
                    Play De-Stress Games 🎮
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setLocation('/sparks')}
                    className="rounded-xl border-emerald-500/30 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/10 font-bold"
                  >
                    Visit Sprouty's Garden 🌱
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    onClick={() => void start()}
                    disabled={loading}
                    className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold px-6 py-2.5 rounded-xl shadow-md shadow-emerald-600/25 border-0 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                  >
                    {loading
                      ? 'Preparing…'
                      : activeActivity === 'Assignment'
                      ? `Start Assignment Sprint (${targetMinutes}m)`
                      : activeActivity === 'Project'
                      ? `Enter Project Flow (${targetMinutes}m)`
                      : activeActivity === 'General Study'
                      ? `Begin Study Session (${targetMinutes}m)`
                      : recommendation?.topic
                      ? `Start Exam Revision (${targetMinutes}m)`
                      : 'Plan Next Subject'}{' '}
                    <ArrowRight size={16} />
                  </Button>

                  {activeActivity === 'Exam Preparation' && (
                    <Button
                      variant="outline"
                      onClick={() => setLocation('/exam-mode')}
                      className="rounded-xl border-emerald-500/30 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/10 font-bold"
                    >
                      Syllabus Topics →
                    </Button>
                  )}

                  {activeActivity === 'Assignment' && (
                    <Button
                      variant="outline"
                      onClick={() => setLocation('/tasks')}
                      className="rounded-xl border-emerald-500/30 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/10 font-bold"
                    >
                      Assignment Queue →
                    </Button>
                  )}

                  {activeActivity === 'Project' && (
                    <Button
                      variant="outline"
                      onClick={() => setLocation('/peer')}
                      className="rounded-xl border-emerald-500/30 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/10 font-bold"
                    >
                      Peer Study Room →
                    </Button>
                  )}
                </>
              )}

              {activeExam && activeActivity === 'Exam Preparation' && (
                <span className="self-center rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 font-mono-app text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                  {activeExam.subject}
                  {activeExam.examAt
                    ? ` · ${Math.max(0, Math.ceil((new Date(activeExam.examAt).getTime() - Date.now()) / 86400000))}d left`
                    : ''}
                </span>
              )}
            </div>
          </div>
        </Card>

        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <Card hover className="flex items-center justify-between p-4 sm:p-5">
            <div>
              <p className="font-mono-app text-[10px] font-bold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                Current Energy
              </p>
              <p className="mt-0.5 font-display text-2xl font-bold flex items-center gap-1.5">
                <span>{currentMood}</span>
                <span>{moodEmoji}</span>
              </p>
            </div>
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-600 text-xl">🌿</span>
          </Card>

          <Card hover className="flex items-center justify-between p-4 sm:p-5">
            <div>
              <p className="font-mono-app text-[10px] font-bold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                Active Intent
              </p>
              <p className="mt-0.5 font-display text-lg font-bold truncate max-w-[160px]">{activeActivity}</p>
            </div>
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-sky-500/10 text-sky-600 text-xl font-bold">
              {activityEmoji}
            </span>
          </Card>

          <Card hover className="flex items-center justify-between p-4 sm:p-5">
            <div>
              <p className="font-mono-app text-[10px] font-bold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                Total XP Earned
              </p>
              <p className="mt-0.5 font-display text-2xl font-bold">{progress.totalXp}</p>
            </div>
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-amber-500/10 text-amber-600 text-xl font-bold">
              <Award size={20} />
            </span>
          </Card>
        </div>
      </div>

      {activeActivity === 'Assignment' && (
        <div className="mt-6">
          <Card className="p-6">
            <div className="flex items-center justify-between border-b border-[hsl(var(--border))] pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">📝</span>
                <div>
                  <h3 className="font-display text-lg font-bold">Priority Assignment Tasks</h3>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">
                    Check off steps right here as you complete your assignment
                  </p>
                </div>
              </div>
              <Button variant="outline" onClick={() => setLocation('/tasks')} className="text-xs py-1.5 px-3 rounded-xl font-semibold">
                Open Full Queue →
              </Button>
            </div>

            <div className="mt-4 space-y-2">
              {openTasksList.length === 0 ? (
                <p className="text-xs italic text-[hsl(var(--muted-foreground))] py-4 text-center">
                  🎉 No pending tasks! Ready to add new items or enjoy your momentum.
                </p>
              ) : (
                openTasksList.slice(0, 4).map((task) => (
                  <div
                    key={task.id}
                    onClick={() => void toggleTask(task)}
                    className="flex items-center justify-between p-3 rounded-2xl border border-[hsl(var(--border))] hover:bg-emerald-500/5 transition cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="grid h-5 w-5 place-items-center rounded-lg border border-emerald-500/50 group-hover:border-emerald-600 transition">
                        {task.status === 'done' && <Check size={14} className="text-emerald-600 font-bold" />}
                      </div>
                      <span className="text-sm font-medium text-[hsl(var(--foreground))]">{task.title}</span>
                    </div>
                    {task.priority && (
                      <span className="text-[10px] font-mono-app uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-800 dark:text-emerald-300">
                        {task.priority}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      )}

      {isBreak && (
        <div className="mt-6">
          <Card className="p-6">
            <div className="flex items-center justify-between border-b border-[hsl(var(--border))] pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">🌿</span>
                <div>
                  <h3 className="font-display text-lg font-bold">Instant Recharge Hub</h3>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">
                    Select any calming station for your {targetMinutes}-minute recovery break
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div
                onClick={() => setLocation('/games')}
                className="p-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 hover:bg-emerald-500/10 transition cursor-pointer group"
              >
                <span className="text-3xl">🎮</span>
                <h4 className="mt-2 font-display text-sm font-bold group-hover:text-emerald-600">De-Stress Games</h4>
                <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">Bubble pop, stone balance, memory flip & tilt maze</p>
              </div>

              <div
                onClick={() => setLocation('/sparks')}
                className="p-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 hover:bg-emerald-500/10 transition cursor-pointer group"
              >
                <span className="text-3xl">🌱</span>
                <h4 className="mt-2 font-display text-sm font-bold group-hover:text-emerald-600">Sprouty's Garden</h4>
                <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">Greenhouse dome, atmosphere modes & living plants</p>
              </div>

              <div
                onClick={() => setLocation('/music')}
                className="p-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 hover:bg-emerald-500/10 transition cursor-pointer group"
              >
                <span className="text-3xl">🎧</span>
                <h4 className="mt-2 font-display text-sm font-bold group-hover:text-emerald-600">Lo-Fi Soundscapes</h4>
                <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">Gentle rain, binaural study beats & coffee shop</p>
              </div>

              <div
                onClick={() => setLocation('/wellness')}
                className="p-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 hover:bg-emerald-500/10 transition cursor-pointer group"
              >
                <span className="text-3xl">🧘</span>
                <h4 className="mt-2 font-display text-sm font-bold group-hover:text-emerald-600">Guided Wellness</h4>
                <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">Box breathing, grounding resets & body scan</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Card hover className="border-l-4 border-l-amber-500">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-amber-500/15 text-amber-600">
              <Flame size={16} />
            </span>
            <span className="font-bold text-sm">{Math.max(1, progress.currentStreak)} Day Momentum</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
            Sustainable rhythm over aggressive burnout. Rest days are honored.
          </p>
        </Card>

        <Card hover className="border-l-4 border-l-emerald-500">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-500/15 text-emerald-600">
              <TimerReset size={16} />
            </span>
            <span className="font-bold text-sm">{progress.studyMinutes} Focus Minutes</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
            Every 15–25 minute focused study block builds lasting memory.
          </p>
        </Card>

        <Card hover className="border-l-4 border-l-sky-500">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-sky-500/15 text-sky-600">
              <Headphones size={16} />
            </span>
            <span className="font-bold text-sm">Context-Aware Soundscapes</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
            Binaural beats and lo-fi tracks adapt to your energy levels.
          </p>
        </Card>
      </div>
    </AppShell>
  );
}
