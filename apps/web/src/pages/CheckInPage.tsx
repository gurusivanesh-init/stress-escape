import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useData } from '@/context/DataContext';

interface TimePreset {
  minutes: number;
  label: string;
  tag?: string;
}

interface ActivityScheme {
  id: string;
  name: string;
  emoji: string;
  subtitle: string;
  defaultMinutes: number;
  minMinutes: number;
  maxMinutes: number;
  stepMinutes: number;
  presets: TimePreset[];
  buttonLabel: string;
}

const ACTIVITY_SCHEMES: Record<string, ActivityScheme> = {
  'Exam Preparation': {
    id: 'Exam Preparation',
    name: 'Exam Preparation',
    emoji: '🎯',
    subtitle: 'Syllabus topics, formulas & high-yield revision',
    defaultMinutes: 45,
    minMinutes: 15,
    maxMinutes: 120,
    stepMinutes: 5,
    presets: [
      { minutes: 25, label: 'Pomodoro Sprint', tag: 'Fast Focus' },
      { minutes: 45, label: 'Core Revision Block', tag: 'Recommended' },
      { minutes: 60, label: 'Deep Practice', tag: 'High Yield' },
      { minutes: 90, label: 'Mock Simulation', tag: 'Intense' },
    ],
    buttonLabel: 'Shape my exam revision',
  },
  Assignment: {
    id: 'Assignment',
    name: 'Assignment',
    emoji: '📝',
    subtitle: 'Problem sets, drafting papers, or structured tasks',
    defaultMinutes: 35,
    minMinutes: 15,
    maxMinutes: 90,
    stepMinutes: 5,
    presets: [
      { minutes: 20, label: 'Quick Polish', tag: 'Light' },
      { minutes: 35, label: 'Problem Set Sprint', tag: 'Recommended' },
      { minutes: 50, label: 'Deep Drafting', tag: 'Flow' },
      { minutes: 75, label: 'Full Assignment Block', tag: 'Deep Work' },
    ],
    buttonLabel: 'Start assignment session',
  },
  Project: {
    id: 'Project',
    name: 'Project',
    emoji: '💻',
    subtitle: 'Coding, design, lab deliverables, or building features',
    defaultMinutes: 50,
    minMinutes: 20,
    maxMinutes: 120,
    stepMinutes: 5,
    presets: [
      { minutes: 30, label: 'Micro Sprint', tag: 'Quick Win' },
      { minutes: 50, label: 'Feature Build', tag: 'Recommended' },
      { minutes: 75, label: 'Architecture & Flow', tag: 'Flow State' },
      { minutes: 90, label: 'Major Milestone', tag: 'Intense' },
    ],
    buttonLabel: 'Launch project sprint',
  },
  'General Study': {
    id: 'General Study',
    name: 'General Study',
    emoji: '📚',
    subtitle: 'Reading chapters, lecture review, or flashcards',
    defaultMinutes: 30,
    minMinutes: 10,
    maxMinutes: 90,
    stepMinutes: 5,
    presets: [
      { minutes: 15, label: 'Flashcards & Recalls', tag: 'Bite-Sized' },
      { minutes: 30, label: 'Chapter Reading', tag: 'Recommended' },
      { minutes: 45, label: 'Concept Mastery', tag: 'Solid' },
      { minutes: 60, label: 'Comprehensive Review', tag: 'Deep Dive' },
    ],
    buttonLabel: 'Shape general study session',
  },
  'Taking a Break': {
    id: 'Taking a Break',
    name: 'Taking a Break',
    emoji: '🌿',
    subtitle: 'Decompress, play mini-games, water Sprouty, or breathe',
    defaultMinutes: 10,
    minMinutes: 5,
    maxMinutes: 30,
    stepMinutes: 5,
    presets: [
      { minutes: 5, label: 'Sprouty Pet & Box Breath', tag: 'Quick Reset' },
      { minutes: 10, label: 'Zen Mini-Game & Soundscapes', tag: 'Popular' },
      { minutes: 15, label: "Sprouty's Garden Stroll", tag: 'Mood Booster' },
      { minutes: 20, label: 'Deep Decompression', tag: 'Rest & Recharge' },
    ],
    buttonLabel: 'Take a restorative break',
  },
};

const BREAK_DESTINATIONS = [
  { id: '/games', title: 'De-Stress Games', desc: 'Bubble pop, stone balance, memory flip & tilt maze', icon: '🎮', badge: 'Interactive' },
  { id: '/sparks', title: "Sprouty's Garden", desc: 'Greenhouse dome, seasonal sparks & botanical growth', icon: '🌱', badge: 'Calming' },
  { id: '/music', title: 'Soundscapes & Audio', desc: 'Lo-fi study beats, ocean rain & binaural tones', icon: '🎧', badge: 'Audio' },
  { id: '/wellness', title: 'Guided Wellness', desc: 'Box breathing, muscle relaxation & mindful grounding', icon: '🧘', badge: 'Mind & Body' },
];

export function CheckInPage() {
  const { request, refresh, loadRecommendation } = useData();
  const [, setLocation] = useLocation();
  const [activity, setActivity] = useState<string>('Exam Preparation');
  const [mood, setMood] = useState<string>('Okay');
  const [minutes, setMinutes] = useState<number>(45);
  const [breakDestination, setBreakDestination] = useState<string>('/games');
  const [saving, setSaving] = useState(false);

  const activeScheme = ACTIVITY_SCHEMES[activity] || ACTIVITY_SCHEMES['Exam Preparation'];

  const moods = [
    { label: 'Calm', emoji: '😌' },
    { label: 'Okay', emoji: '🙂' },
    { label: 'Tired', emoji: '🥱' },
    { label: 'Stressed', emoji: '😰' },
    { label: 'Overwhelmed', emoji: '🤯' },
  ];

  const handleSelectActivity = (selected: string) => {
    setActivity(selected);
    const newScheme = ACTIVITY_SCHEMES[selected];
    if (newScheme && (minutes < newScheme.minMinutes || minutes > newScheme.maxMinutes)) {
      setMinutes(newScheme.defaultMinutes);
    }
  };

  const moodTip = useMemo(() => {
    if (['Overwhelmed', 'Stressed'].includes(mood)) {
      return {
        icon: '🛡️',
        text: "Your mind is carrying heavy tension. We recommend lighter micro-blocks under 25 min with extra breathing pauses so you don't burn out.",
      };
    }
    if (mood === 'Tired') {
      return {
        icon: '☕',
        text: 'Low energy detected. Choose a lighter 15–20 min session or a restorative break before tackling difficult topics.',
      };
    }
    return {
      icon: '✨',
      text: "Great energy balance! You're in a clear mindset for productive, flow-state learning.",
    };
  }, [mood]);

  const submit = async () => {
    setSaving(true);
    try {
      await request('/api/check-ins', {
        method: 'POST',
        body: JSON.stringify({ activity, mood, availableMinutes: minutes }),
      });
      await refresh();
      await loadRecommendation();
      setLocation(activity === 'Taking a Break' ? breakDestination : '/home');
    } finally {
      setSaving(false);
    }
  };

  const isBreak = activity === 'Taking a Break';

  return (
    <div className="min-h-screen grid place-items-center bg-[hsl(var(--background))] p-4 sm:p-6">
      <Card className="relative w-full max-w-3xl p-6 sm:p-10 shadow-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card)/0.98)] backdrop-blur-xl rounded-3xl">
        <button
          onClick={() => setLocation('/home')}
          className="absolute top-6 right-6 text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition cursor-pointer p-1.5 rounded-full hover:bg-[hsl(var(--muted))]"
          title="Return to Dashboard"
        >
          ✕
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 font-mono-app text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
          Smart check-in
        </div>

        <h1 className="mt-3 font-display text-3xl font-bold sm:text-5xl tracking-tight">Meet yourself where you are.</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          No judgment. We adapt the session duration, breaks, and destination to your real-time state.
        </p>

        <div className="mt-8">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-[hsl(var(--foreground))]">1. What are you working on?</p>
            <span className="text-xs text-[hsl(var(--muted-foreground))] italic">{activeScheme.subtitle}</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {Object.values(ACTIVITY_SCHEMES).map((scheme) => {
              const isSelected = activity === scheme.name;
              return (
                <button
                  key={scheme.id}
                  onClick={() => handleSelectActivity(scheme.name)}
                  className={`group relative flex flex-col items-center justify-center rounded-2xl border p-3.5 text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 font-bold shadow-md shadow-emerald-500/10 ring-2 ring-emerald-500/30 scale-[1.02]'
                      : 'border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))] hover:border-emerald-500/40 text-[hsl(var(--foreground))]'
                  }`}
                >
                  <span className="text-2xl transition-transform group-hover:scale-110">{scheme.emoji}</span>
                  <span className="mt-1.5 text-xs font-semibold leading-tight">{scheme.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-7">
          <p className="text-sm font-bold text-[hsl(var(--foreground))]">2. How are you feeling right now?</p>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {moods.map((item) => {
              const isSelected = mood === item.label;
              return (
                <button
                  key={item.label}
                  onClick={() => setMood(item.label)}
                  className={`group flex flex-col items-center rounded-2xl border p-3.5 text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 font-bold shadow-md shadow-emerald-500/10 ring-2 ring-emerald-500/30 scale-[1.02]'
                      : 'border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))] hover:border-emerald-500/40 text-[hsl(var(--foreground))]'
                  }`}
                >
                  <span className="text-2xl transition-transform group-hover:scale-110">{item.emoji}</span>
                  <span className="mt-1.5 text-xs">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-900 dark:text-emerald-200">
            <span className="text-base select-none">{moodTip.icon}</span>
            <p className="leading-relaxed font-medium">
              <span className="font-bold">Adaptive Insight:</span> {moodTip.text}
            </p>
          </div>
        </div>

        <div className="mt-7">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-[hsl(var(--foreground))]">3. Time allocation for {activeScheme.name}</p>
            <span className="font-mono-app text-sm font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full">
              {minutes} min
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {activeScheme.presets.map((preset) => {
              const isSelected = minutes === preset.minutes;
              return (
                <button
                  key={preset.minutes}
                  type="button"
                  onClick={() => setMinutes(preset.minutes)}
                  className={`relative flex flex-col items-center justify-center rounded-2xl border p-2.5 text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500/20 text-emerald-900 dark:text-emerald-100 font-bold shadow-xs ring-1 ring-emerald-500/40'
                      : 'border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
                  }`}
                >
                  {preset.tag && (
                    <span className="text-[9px] font-mono-app uppercase font-bold text-emerald-600 dark:text-emerald-400 mb-0.5">
                      {preset.tag}
                    </span>
                  )}
                  <span className="font-mono-app text-base font-extrabold">{preset.minutes}m</span>
                  <span className="text-[11px] leading-tight font-medium opacity-90">{preset.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4">
            <input
              type="range"
              min={activeScheme.minMinutes}
              max={activeScheme.maxMinutes}
              step={activeScheme.stepMinutes}
              value={minutes}
              onChange={(e) => setMinutes(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[hsl(var(--muted-foreground))] mt-1 font-mono-app">
              <span>{activeScheme.minMinutes}m min</span>
              <span>Recommended: {activeScheme.defaultMinutes}m</span>
              <span>{activeScheme.maxMinutes}m max</span>
            </div>
          </div>
        </div>

        {isBreak && (
          <div className="mt-7 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 animate-in fade-in slide-in-from-top-3 duration-300">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                🌿 Where would you like to spend your break?
              </p>
              <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">Instant smart redirection</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BREAK_DESTINATIONS.map((dest) => {
                const isChosen = breakDestination === dest.id;
                return (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => setBreakDestination(dest.id)}
                    className={`flex items-start gap-3 rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                      isChosen
                        ? 'border-emerald-500 bg-white/90 dark:bg-slate-900/90 shadow-md ring-2 ring-emerald-500/30'
                        : 'border-emerald-500/20 bg-white/50 dark:bg-slate-900/40 hover:bg-white/70 dark:hover:bg-slate-900/70'
                    }`}
                  >
                    <span className="text-2xl mt-0.5">{dest.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[hsl(var(--foreground))]">{dest.title}</span>
                        <span className="text-[10px] font-mono-app rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 font-semibold">
                          {dest.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-[hsl(var(--muted-foreground))] mt-0.5 leading-snug">{dest.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-col sm:flex-row items-center gap-3">
          <Button
            className="w-full sm:w-auto bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold px-7 py-3 rounded-xl shadow-lg shadow-emerald-600/25 border-0 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer text-sm"
            onClick={() => void submit()}
            disabled={saving}
          >
            {saving ? (
              'Saving & Adapting…'
            ) : isBreak ? (
              <>
                Take {minutes} min break in {BREAK_DESTINATIONS.find((d) => d.id === breakDestination)?.title}{' '}
                <ArrowRight size={16} />
              </>
            ) : (
              <>
                {activeScheme.buttonLabel} ({minutes}m) <ArrowRight size={16} />
              </>
            )}
          </Button>

          <span className="text-xs text-[hsl(var(--muted-foreground))]">
            {isBreak
              ? 'Awards +5 XP and redirects straight to your calming activity.'
              : 'Awards +5 XP and organizes your adaptive study syllabus.'}
          </span>
        </div>
      </Card>
    </div>
  );
}
