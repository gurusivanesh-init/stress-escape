import { useEffect, useState } from 'react';
import { ArrowRight, Heart, ShieldCheck, Sparkles } from 'lucide-react';
import { useLocation } from 'wouter';
import { AuroraCanvas } from '@/components/aurora-canvas';
import { Logo } from '@/components/layout/Logo';
import { SoundscapeFloatingPlayer } from '@/components/soundscape-player';
import { Sprouty, SproutyFloatingWidget } from '@/components/sprouty';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export function LandingPage() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    localStorage.setItem('stress_escape_has_visited', 'true');
  }, []);

  const [selectedStress, setSelectedStress] = useState<'exam' | 'drained' | 'procrastinating' | 'overthinking'>('exam');
  const [sampleBubbles, setSampleBubbles] = useState<boolean[]>([false, false, false, false, false, false]);

  const stressPresets = {
    exam: {
      title: 'Exam in 48 Hours',
      emoji: '😰',
      glow: 'from-amber-500/20 via-rose-500/15 to-emerald-500/20',
      tag: 'Urgent Yet Steady',
      step1: 'Active recall: 25-minute single-topic focus sprint',
      step2: '432Hz Alpha Wave binaural drone to calm heartbeat',
      step3: '3-minute post-session Lotus breathing decompress',
      sproutyMood: 'focused' as const,
      sproutyQuote: "Don't look at the whole mountain. Just master the next 2 topics. You've got this! 🌿",
    },
    drained: {
      title: 'Burnout & Exhaustion',
      emoji: '🥱',
      glow: 'from-sky-500/20 via-indigo-500/15 to-purple-500/20',
      tag: 'Gentle Recovery',
      step1: 'Zero study for next 20 mins — guilt-free permission',
      step2: 'Listen to Gentle Rainy Window soundscape',
      step3: 'Gentle neck & shoulder desk release stretch',
      sproutyMood: 'sleepy' as const,
      sproutyQuote: 'Rest is not wasted time. Rest is what allows your brain to encode memories. Sleep well! 🌙',
    },
    procrastinating: {
      title: 'Procrastination Trap',
      emoji: '🌀',
      glow: 'from-emerald-500/20 via-teal-500/15 to-amber-500/20',
      tag: 'Micro-Momentum',
      step1: 'The 5-Minute Rule: Just open the doc for 300 seconds',
      step2: 'Pop 6 tactile bubbles below to release tension',
      step3: 'Low-stakes 3-question active recall test',
      sproutyMood: 'cheering' as const,
      sproutyQuote: 'You do not need motivation to start. Action creates motivation. Just 5 minutes! 🚀',
    },
    overthinking: {
      title: 'Overthinking & Imposter Dread',
      emoji: '💭',
      glow: 'from-purple-500/20 via-pink-500/15 to-teal-500/20',
      tag: 'Cognitive Grounding',
      step1: '5-4-3-2-1 Sensory Grounding exercise',
      step2: 'Deposit 1 win into your Gratitude Jar',
      step3: 'Talk through your worry with Sprouty in private',
      sproutyMood: 'zen' as const,
      sproutyQuote: 'Your worth as a human being is not printed on any exam scorecard. Breathe deeply. ✨',
    },
  };

  const activeRecipe = stressPresets[selectedStress];

  const handlePopSample = (idx: number) => {
    if (sampleBubbles[idx]) return;
    const next = [...sampleBubbles];
    next[idx] = true;
    setSampleBubbles(next);
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(450 + idx * 70, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch {}
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[hsl(var(--background))] text-[hsl(var(--foreground))]">
      <AuroraCanvas className="fixed inset-0 z-0" />
      <SproutyFloatingWidget />

      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-10">
        <Logo />
        <div className="flex items-center gap-3">
          <SoundscapeFloatingPlayer />
          <Button variant="outline" onClick={() => setLocation('/login')} className="text-xs sm:text-sm">
            Log in
          </Button>
          <Button onClick={() => setLocation('/register')} className="text-xs sm:text-sm">
            Get Started Free <ArrowRight size={15} />
          </Button>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-7xl px-6 pt-8 pb-20 md:px-10">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 font-mono-app text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 shadow-2xs">
              <span>🌿</span>
              <span>Study Well, Feel Better, Be your Best</span>
            </div>

            <h1 className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl text-[hsl(var(--foreground))]">
              A smarter, kinder companion for every{' '}
              <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-sky-500 bg-clip-text text-transparent">
                student journey.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-[hsl(var(--muted-foreground))]">
              Where academic planning meets genuine mental wellbeing. Stress Escape adapts around your workload, mood,
              and deadlines — giving you <strong>one clear next step</strong> with zero productivity guilt.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Button
                onClick={() => setLocation('/register')}
                className="px-6 py-3.5 text-base font-bold shadow-md shadow-emerald-600/20"
              >
                Create Your Free Space <ArrowRight size={18} />
              </Button>
              <Button
                variant="outline"
                onClick={() => setLocation('/login')}
                className="px-6 py-3.5 text-base font-semibold"
              >
                I have an account
              </Button>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-[hsl(var(--border))] pt-6 text-xs text-[hsl(var(--muted-foreground))] font-medium">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-emerald-600" />
                <span>100% Privacy Isolated</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-amber-500" />
                <span>Adaptive Recommendation Engine</span>
              </div>
              <div className="flex items-center gap-2">
                <Heart size={16} className="text-rose-500" />
                <span>Zero Toxic Guilt</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl border border-emerald-500/30 bg-white dark:bg-slate-900 p-6 md:p-8 shadow-2xl transition-all duration-500">
              <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-4">
                <div>
                  <span className="font-mono-app text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    Live Interactive Demo
                  </span>
                  <h3 className="font-display text-xl font-bold">Select How You Feel Right Now:</h3>
                </div>
                <span className="text-3xl">{activeRecipe.emoji}</span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'exam', label: 'Exam in 48h', emoji: '😰' },
                    { id: 'drained', label: 'Burned Out', emoji: '🥱' },
                    { id: 'procrastinating', label: 'Stuck in Loop', emoji: '🌀' },
                    { id: 'overthinking', label: 'Overthinking', emoji: '💭' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedStress(item.id)}
                    className={`flex items-center gap-2 rounded-xl p-2.5 text-xs font-semibold transition cursor-pointer ${
                      selectedStress === item.id
                        ? 'border-2 border-emerald-500 bg-[hsl(var(--card))] shadow-sm text-emerald-900 dark:text-emerald-200'
                        : 'border border-black/10 dark:border-white/10 bg-[hsl(var(--card)/0.6)] hover:bg-[hsl(var(--card))]'
                    }`}
                  >
                    <span>{item.emoji}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                ))}
              </div>

              <div className="mt-5 rounded-2xl border border-black/10 dark:border-white/10 bg-[hsl(var(--card)/0.85)] p-4 shadow-inner">
                <div className="flex items-center justify-between">
                  <span className="font-mono-app text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {activeRecipe.tag}
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    Calculated by Sprouty AI
                  </span>
                </div>

                <div className="mt-3 space-y-2 text-xs font-medium">
                  <div className="flex items-center gap-2">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-500 text-white font-bold text-[10px]">
                      1
                    </span>
                    <span>{activeRecipe.step1}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-teal-500 text-white font-bold text-[10px]">
                      2
                    </span>
                    <span>{activeRecipe.step2}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-sky-500 text-white font-bold text-[10px]">
                      3
                    </span>
                    <span>{activeRecipe.step3}</span>
                  </div>
                </div>

                <div className="mt-4 border-t border-[hsl(var(--border))] pt-3">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[hsl(var(--muted-foreground))]">
                    <span>Quick tactile discharge:</span>
                    <button
                      onClick={() => setSampleBubbles([false, false, false, false, false, false])}
                      className="text-emerald-600 hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                  <div className="mt-2 grid grid-cols-6 gap-1.5">
                    {sampleBubbles.map((popped, i) => (
                      <button
                        key={i}
                        onClick={() => handlePopSample(i)}
                        className={`h-8 rounded-xl transition-all cursor-pointer ${
                          popped
                            ? 'scale-90 bg-emerald-500/20 text-emerald-600 text-[10px] font-bold'
                            : 'bg-gradient-to-tr from-emerald-400 to-teal-300 shadow-xs hover:scale-105 active:scale-75'
                        }`}
                      >
                        {popped ? '✓' : ''}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-2xl bg-emerald-500/10 p-3">
                <Sprouty size="sm" mood={activeRecipe.sproutyMood} interactive={false} />
                <p className="text-xs font-medium italic text-[hsl(var(--foreground))]">"{activeRecipe.sproutyQuote}"</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-6 py-16 md:px-10 border-t border-[hsl(var(--border))]">
        <div className="text-center max-w-2xl mx-auto">
          <span className="rounded-full bg-emerald-500/10 px-3 py-1 font-mono-app text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            Same Pieces. A Bigger Picture.
          </span>
          <h2 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Everything students need, harmonized into one loop.
          </h2>
          <p className="mt-3 text-sm text-[hsl(var(--muted-foreground))]">
            We solved what MyStudyLife, Quabble, and Onsen left separate. Study smart, recover deeply.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <Card hover className="relative overflow-hidden bg-gradient-to-br from-emerald-500/10 via-transparent to-transparent">
            <span className="text-3xl">🎯</span>
            <h3 className="mt-3 font-display text-2xl font-bold">Adaptive Study Planner</h3>
            <p className="mt-2 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
              Calculates exam deadlines, topic priority, and current mood. Tells you the exact 1 next topic to study
              without analysis paralysis.
            </p>
            <div className="mt-5 rounded-2xl bg-[hsl(var(--muted)/0.6)] p-3 text-xs font-mono-app">
              <div className="flex justify-between">
                <span>DBMS: Normalization</span>
                <span className="text-emerald-600 font-bold">25 min focus</span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700">
                <div className="h-full w-2/3 rounded-full bg-emerald-500" />
              </div>
            </div>
          </Card>

          <Card hover className="relative overflow-hidden bg-gradient-to-br from-sky-500/10 via-transparent to-transparent">
            <span className="text-3xl">🫧</span>
            <h3 className="mt-3 font-display text-2xl font-bold">Mindful Mini-Games & Posture</h3>
            <p className="mt-2 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
              Bubble wrap poppers, Lotus breath chimes, and 1-minute chair de-stressors to discharge physical anxiety
              between study blocks.
            </p>
            <div className="mt-5 flex items-center justify-between rounded-2xl bg-[hsl(var(--muted)/0.6)] p-3 text-xs">
              <span className="font-semibold">Desk De-Stressor: Skyward Reach</span>
              <span className="rounded-full bg-sky-500/20 px-2 py-0.5 font-mono-app text-[10px] font-bold text-sky-700 dark:text-sky-300">
                1 min
              </span>
            </div>
          </Card>

          <Card hover className="relative overflow-hidden bg-gradient-to-br from-amber-500/10 via-transparent to-transparent">
            <span className="text-3xl">🌱</span>
            <h3 className="mt-3 font-display text-2xl font-bold">Empathetic Sprouty AI</h3>
            <p className="mt-2 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
              An AI companion that remembers what stresses you, suggests healthy breaks, and maintains 100% strict user
              privacy separation.
            </p>
            <div className="mt-5 rounded-2xl bg-[hsl(var(--muted)/0.6)] p-3 text-xs italic text-[hsl(var(--foreground))]">
              "You conquered 2 tough topics yesterday. Let's start with an easy win today!"
            </div>
          </Card>

          <Card hover className="relative overflow-hidden bg-gradient-to-br from-teal-500/10 via-transparent to-transparent">
            <span className="text-3xl">👥</span>
            <h3 className="mt-3 font-display text-2xl font-bold">Silent Peer Study Pods</h3>
            <p className="mt-2 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
              Co-study with classmates via synchronized focus timers, peer encouragement nudges, and shared task
              checklists without toxic competition.
            </p>
          </Card>

          <Card hover className="relative overflow-hidden bg-gradient-to-br from-indigo-500/10 via-transparent to-transparent">
            <span className="text-3xl">🎧</span>
            <h3 className="mt-3 font-display text-2xl font-bold">Synthesized Soundscapes</h3>
            <p className="mt-2 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
              Pink-filtered rainfall, 432Hz binaural alpha waves, and gentle ocean drifts that work offline with zero
              external streaming links.
            </p>
          </Card>

          <Card hover className="relative overflow-hidden bg-gradient-to-br from-pink-500/10 via-transparent to-transparent">
            <span className="text-3xl">🫙</span>
            <h3 className="mt-3 font-display text-2xl font-bold">The Gratitude Jar</h3>
            <p className="mt-2 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
              Celebrate tiny everyday milestones. Shake the jar during pre-exam jitters to recall past hurdles you've
              successfully overcome.
            </p>
          </Card>
        </div>
      </section>

      <footer className="relative z-10 border-t border-[hsl(var(--border))] py-10 text-center text-xs text-[hsl(var(--muted-foreground))]">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Logo compact />
          <span className="font-semibold text-[hsl(var(--foreground))]">Stress Escape</span>
        </div>
        <p>Plan Better • Feel Brighter • Grow Stronger</p>
        <p className="mt-1 opacity-60">Made with care for every student who ever felt overwhelmed.</p>
      </footer>
    </div>
  );
}
