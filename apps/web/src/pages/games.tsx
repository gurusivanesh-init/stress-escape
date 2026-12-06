import { useState, useEffect, useRef, useMemo, type ReactElement } from 'react';
import {
  Gamepad2, Sparkles, RotateCcw, Volume2, VolumeX, Award,
  ArrowRight, Heart, Zap, CheckCircle2, Trophy, Clock,
  Info, HelpCircle, X, Flower2, CloudSun, Moon, Sun,
  Music, Feather, Waves, RefreshCw, Send, Plus
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeading } from '@/components/ui/PageHeading';
import { useData } from '@/context/DataContext';

// ====================================================
// WEB AUDIO SYNTHESIZER FOR TACTILE & HARMONIC CHIMES
// ====================================================
function playSynthSound(freq: number, type: OscillatorType = 'sine', duration = 0.15, vol = 0.1) {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {}
}

function playPopSound(texture: 'crisp' | 'water' | 'crystal' = 'crisp') {
  if (texture === 'water') {
    const pitch = 450 + Math.random() * 200;
    playSynthSound(pitch, 'sine', 0.1, 0.16);
  } else if (texture === 'crystal') {
    const pitch = 850 + Math.random() * 300;
    playSynthSound(pitch, 'triangle', 0.18, 0.12);
  } else {
    const pitch = 350 + Math.random() * 250;
    playSynthSound(pitch, 'triangle', 0.08, 0.16);
  }
}

function playZenChime(index = 0, style: 'chime' | 'bowl' | 'harp' = 'chime') {
  const notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25]; // C, D, E, G, A, C5
  const note = notes[index % notes.length];
  if (style === 'bowl') {
    playSynthSound(note, 'sine', 1.2, 0.18);
    setTimeout(() => playSynthSound(note * 2.01, 'sine', 0.8, 0.06), 35);
  } else if (style === 'harp') {
    playSynthSound(note * 1.5, 'triangle', 0.45, 0.14);
  } else {
    playSynthSound(note, 'sine', 0.6, 0.14);
  }
}

// ====================================================
// MINDFUL SCIENTIFIC PRINCIPLES & INFO DEFINITIONS
// ====================================================
export interface GameInfoDetails {
  id: string;
  title: string;
  category: string;
  emoji: string;
  sproutyWisdom: string;
  scientificPrinciple: string;
  howToPlay: string[];
  mindfulBenefits: string[];
}

export const GAME_INFOS: Record<string, GameInfoDetails> = {
  'bubble-wrap': {
    id: 'bubble-wrap',
    title: 'Bubble Wrap Popper',
    category: 'Sensory Tactile Grounding',
    emoji: '🎈',
    sproutyWisdom: 'Pop away, friend! Tactile popping satisfies your brain’s fidgeting instincts and discharges restless physical tension. 🌱',
    scientificPrinciple: 'Somatosensory Distraction & Dopamine Micro-Relief: Physical repetitive micro-pressing delivers instant acoustic tactile feedback, disrupting the body’s sympathetic nervous arousal (the muscle-tightening fight-or-flight feedback loop).',
    howToPlay: [
      'Click or tap any bubble on the sheet to pop it with real-time acoustic feedback.',
      'Switch between Crisp Vinyl, Water Drops, and Starlight crystal sound textures.',
      'Enable "Endless Fidget Flow" if you want popped bubbles to gently regenerate for indefinite decompression.',
      'Turn on "Breath Sync" to pop in rhythm with calming inhalations and exhalations.',
    ],
    mindfulBenefits: [
      'Discharges physical restlessness & desk jitteriness',
      'Provides immediate tactile sensory anchoring',
      'Boosts focus through non-intrusive micro-play',
    ],
  },
  'lotus-breathe': {
    id: 'lotus-breathe',
    title: 'Breathe & Bloom',
    category: 'Vagus Nerve Respiration',
    emoji: '🪷',
    sproutyWisdom: 'Follow the gentle rhythm of the flower. When your breathing slows to a tranquil rhythm, anxiety has no room to stay. 🌱',
    scientificPrinciple: 'Vagal Paced Respiration (0.1 Hz Baroreflex Activation): Expanding and contracting visual halos stimulate heart-rate variability (HRV), immediately signaling the parasympathetic nervous system to slow heart rate and lower cortisol.',
    howToPlay: [
      'Inhale as the lotus aura expands outward; exhale as the halo contracts inward.',
      'Tap the center bloom to chime harmonic frequencies and grow radiant petals.',
      'Switch breathing rhythms: 4-4 Equal Balance, 4-7-8 Deep Rest, or 5-5 Heart Coherence.',
      'Customize flower visual style between Lotus, Sunflower, and Lavender.',
    ],
    mindfulBenefits: [
      'Quickly lowers elevated pulse and blood pressure',
      'Rebalances autonomic nervous system tone',
      'Clears mental fog and racing thoughts',
    ],
  },
  'stress-clouds': {
    id: 'stress-clouds',
    title: 'Stress Cloud Dissolver',
    category: 'Cognitive Defusion & Reframing',
    emoji: '☁️',
    sproutyWisdom: 'Intrusive thoughts are just passing clouds in the clear blue sky of your mind. Notice them, dissolve them, and let them go. 🌱',
    scientificPrinciple: 'Cognitive Defusion (ACT Therapy): Visual externalization of intrusive anxious thoughts separates the thinking self from the observer self, reducing emotional amygdala reactivity while cognitive reframing restores self-efficacy.',
    howToPlay: [
      'Tap any floating cloud of worry to dissolve it into starlight sparkles and reveal its empowering truth.',
      'Type your own custom worry (e.g., "Upcoming math exam") to intentionally dissolve personal stressors.',
      'Switch atmospheric skies between Golden Sunset, Starlit Night, and Morning Sky.',
      'Dissolve all clouds to restore the crystal clear horizon!',
    ],
    mindfulBenefits: [
      'Halts rumination and catastrophic overthinking',
      'Validates difficult emotions with compassionate reframing',
      'Restores self-confidence before exams and deadlines',
    ],
  },
  'zen-sand': {
    id: 'zen-sand',
    title: 'Zen Sand Rake',
    category: 'Kinesthetic Bilateral Flow',
    emoji: '🎋',
    sproutyWisdom: 'Smooth, continuous strokes on the sand clear mental clutter like morning mist. Breathe into each curve! 🌱',
    scientificPrinciple: 'Kinesthetic Mindfulness & Alpha Wave Induction: Rhythmic, continuous hand-eye gestures engage the motor sensory cortex, stimulating bilateral integration and inducing 8–12 Hz alpha brainwave rhythms identical to deep meditation.',
    howToPlay: [
      'Click or drag your finger across the sand canvas to rake peaceful concentric curves.',
      'Switch tools: 3-Prong Wooden Rake, River Stone Dropper (drop smooth pebbles with ripple rings), or Bamboo Smoother.',
      'Choose mineral grounds: Kyoto Beige Sand, Temple White Quartz, or Volcanic Black Basalt.',
      'Hit "Smooth Sand" anytime to restore a fresh pristine raking surface.',
    ],
    mindfulBenefits: [
      'Promotes grounded mental stillness and deep focus',
      'Enhances spatial kinesthetic awareness',
      'Relieves digital eye strain and cognitive overload',
    ],
  },
  'chime-memory': {
    id: 'chime-memory',
    title: 'Harmonic Chime Flow',
    category: 'Harmonic Auditory Focus',
    emoji: '🔔',
    sproutyWisdom: 'Pentatonic chime frequencies never produce a wrong note. Listen, repeat, or compose your own tranquil song! 🌱',
    scientificPrinciple: 'Pentatonic Auditory Consonance: The pentatonic musical scale contains zero dissonant half-steps, eliminating auditory micro-stress while gentle working-memory recall anchors cognitive attention without performance anxiety.',
    howToPlay: [
      'In Memory Flow Mode: Listen to the gentle sequence of bells and repeat them at your own comfortable pace.',
      'In Free Meditation Mode: Play all 6 harmonic bells freely like a zen instrument with zero rules, scores, or timers!',
      'Choose acoustic styles: Temple Wind Chimes, Tibetan Singing Bowls, or Crystal Harp.',
      'Mistakes in Memory Flow are never penalized; the soothing bells replay softly.',
    ],
    mindfulBenefits: [
      'Sharpens working memory and auditory processing',
      'Provides calming vibrational sound therapy',
      'Centers scattered attention into focused flow',
    ],
  },
};

// ====================================================
// GAME INFO MODAL COMPONENT
// ====================================================
function GameInfoModal({
  info,
  onClose,
}: {
  info: GameInfoDetails | null;
  onClose: () => void;
}) {
  if (!info) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl rounded-3xl border border-emerald-500/30 bg-[hsl(var(--card)/0.98)] p-6 md:p-8 shadow-2xl backdrop-blur-xl animate-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 grid h-8 w-8 place-items-center rounded-full text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))] transition cursor-pointer"
          title="Close Info"
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3.5 border-b border-[hsl(var(--border))] pb-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-500/15 text-2xl border border-emerald-500/20 shadow-inner">
            {info.emoji}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono-app text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {info.category}
              </span>
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-300">
                Stress Escape Principle
              </span>
            </div>
            <h3 className="font-display text-2xl font-bold text-[hsl(var(--foreground))]">{info.title}</h3>
          </div>
        </div>

        <div className="mt-4 space-y-4 max-h-[70vh] overflow-y-auto pr-1">
          {/* Sprouty's Wisdom Speech */}
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 text-xs text-emerald-900 dark:text-emerald-200 shadow-xs">
            <span className="text-xl select-none">🌱</span>
            <div>
              <span className="font-mono-app text-[9px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 block mb-0.5">
                Sprouty's Wisdom
              </span>
              <p className="leading-relaxed font-medium italic">
                "{info.sproutyWisdom}"
              </p>
            </div>
          </div>

          {/* Scientific Principle */}
          <div className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--muted)/0.4)] p-4">
            <h4 className="flex items-center gap-1.5 font-mono-app text-xs font-bold uppercase tracking-wider text-[hsl(var(--foreground))]">
              <Sparkles size={14} className="text-amber-500" /> The Mindful Science
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
              {info.scientificPrinciple}
            </p>
          </div>

          {/* How to Play */}
          <div>
            <h4 className="font-mono-app text-xs font-bold uppercase tracking-wider text-[hsl(var(--foreground))] mb-2">
              ✨ How to Play
            </h4>
            <ul className="space-y-1.5">
              {info.howToPlay.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-[hsl(var(--foreground))]">
                  <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-emerald-500/20 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-snug">{step}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Mindful Benefits */}
          <div>
            <h4 className="font-mono-app text-xs font-bold uppercase tracking-wider text-[hsl(var(--foreground))] mb-2">
              🎯 Stress Relief Benefits
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {info.mindfulBenefits.map((b, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-emerald-500/20 bg-emerald-500/5 px-2.5 py-1 text-[11px] font-medium text-emerald-800 dark:text-emerald-300"
                >
                  ✓ {b}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-5 pt-3 border-t border-[hsl(var(--border))] flex justify-end">
          <button
            onClick={onClose}
            className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold px-5 py-2 text-xs shadow-md shadow-emerald-600/20 cursor-pointer transition"
          >
            Understood! Play Game →
          </button>
        </div>
      </div>
    </div>
  );
}

// ====================================================
// GAME 1: Bubble Wrap Popper (Enhanced Features)
// ====================================================
function BubbleWrapGame({
  onWin,
  onOpenInfo,
}: {
  onWin: () => void;
  onOpenInfo?: () => void;
}) {
  const total = 36;
  const [bubbles, setBubbles] = useState<boolean[]>(Array(total).fill(false));
  const [popsCount, setPopsCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [soundTexture, setSoundTexture] = useState<'crisp' | 'water' | 'crystal'>('crisp');
  const [isEndless, setIsEndless] = useState(false);
  const [breathSync, setBreathSync] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Inhale' | 'Exhale'>('Inhale');
  const comboTimerRef = useRef<number | null>(null);

  // Breath rhythm pulse when breathSync is active
  useEffect(() => {
    if (!breathSync) return;
    const interval = setInterval(() => {
      setBreathPhase(p => (p === 'Inhale' ? 'Exhale' : 'Inhale'));
    }, 4000);
    return () => clearInterval(interval);
  }, [breathSync]);

  const popBubble = (idx: number) => {
    if (bubbles[idx]) return;
    const next = [...bubbles];
    next[idx] = true;
    setBubbles(next);
    setPopsCount(c => c + 1);
    setCombo(c => c + 1);
    playPopSound(soundTexture);

    if (comboTimerRef.current) clearTimeout(comboTimerRef.current);
    comboTimerRef.current = window.setTimeout(() => setCombo(0), 1200);

    // In endless mode, bubble gently reforms after 2.8s
    if (isEndless) {
      setTimeout(() => {
        setBubbles(current => {
          const renewed = [...current];
          renewed[idx] = false;
          return renewed;
        });
      }, 2800);
    }

    // Win condition in sheet mode
    if (!isEndless && next.every(b => b)) {
      setTimeout(() => onWin(), 400);
    }
  };

  const popAll = () => {
    setBubbles(Array(total).fill(true));
    setPopsCount(c => c + total);
    setCombo(total);
    for (let i = 0; i < 6; i++) {
      setTimeout(() => playPopSound(soundTexture), i * 60);
    }
    setTimeout(() => onWin(), 600);
  };

  const reset = () => {
    setBubbles(Array(total).fill(false));
    setCombo(0);
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      {/* Top Bar with Metrics & Controls */}
      <div className="flex w-full flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <span className="font-mono-app font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full">
            Total Pops: {popsCount}
          </span>
          {combo > 3 && (
            <span className="animate-bounce rounded-full bg-amber-500/20 px-2.5 py-0.5 font-mono-app font-bold text-amber-600 dark:text-amber-400">
              🔥 {combo}x Combo!
            </span>
          )}
          {breathSync && (
            <span className="font-mono-app uppercase font-bold text-teal-600 dark:text-teal-300 animate-pulse">
              🌬️ {breathPhase}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {onOpenInfo && (
            <button
              onClick={onOpenInfo}
              className="flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
              title="Game info & science"
            >
              <Info size={13} />
              <span>Info</span>
            </button>
          )}

          <button
            onClick={popAll}
            className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-1 font-semibold text-amber-600 hover:bg-amber-500/20 dark:text-amber-400 cursor-pointer"
          >
            ⚡ Mega Burst
          </button>

          <button
            onClick={reset}
            className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-2.5 py-1 hover:bg-[hsl(var(--muted))] cursor-pointer"
            title="Reset sheet"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      {/* Feature Customization Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 w-full p-2.5 rounded-2xl bg-[hsl(var(--muted)/0.4)] border border-[hsl(var(--border))] text-xs">
        {/* Sound Texture Palette */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-[hsl(var(--muted-foreground))]">Sound:</span>
          {(['crisp', 'water', 'crystal'] as const).map(t => (
            <button
              key={t}
              onClick={() => setSoundTexture(t)}
              className={`px-2.5 py-0.5 rounded-lg capitalize transition cursor-pointer ${
                soundTexture === t
                  ? 'bg-emerald-500 text-white font-bold shadow-xs'
                  : 'bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
              }`}
            >
              {t === 'crisp' ? '🎈 Crisp' : t === 'water' ? '💧 Water' : '✨ Crystal'}
            </button>
          ))}
        </div>

        {/* Mode Toggles */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsEndless(!isEndless)}
            className={`px-2.5 py-0.5 rounded-lg font-medium transition cursor-pointer border ${
              isEndless
                ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-bold'
                : 'border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))]'
            }`}
          >
            ♾️ {isEndless ? 'Endless Fidget: ON' : 'Endless: Off'}
          </button>

          <button
            onClick={() => setBreathSync(!breathSync)}
            className={`px-2.5 py-0.5 rounded-lg font-medium transition cursor-pointer border ${
              breathSync
                ? 'border-teal-500 bg-teal-500/15 text-teal-700 dark:text-teal-300 font-bold'
                : 'border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))]'
            }`}
          >
            🌬️ {breathSync ? 'Breath Sync: ON' : 'Breath Sync'}
          </button>
        </div>
      </div>

      {/* Bubble Grid */}
      <div
        className={`grid grid-cols-6 gap-3 rounded-3xl border border-[hsl(var(--border))] p-6 shadow-inner transition-all duration-1000 ${
          breathSync
            ? breathPhase === 'Inhale'
              ? 'bg-gradient-to-b from-teal-500/20 via-sky-500/15 to-indigo-500/15 ring-2 ring-teal-400/40'
              : 'bg-gradient-to-b from-sky-500/10 to-indigo-500/10'
            : 'bg-gradient-to-b from-sky-500/10 to-indigo-500/10'
        }`}
      >
        {bubbles.map((popped, i) => (
          <button
            key={i}
            onClick={() => popBubble(i)}
            className={`relative grid h-12 w-12 place-items-center rounded-2xl transition-all duration-150 active:scale-85 cursor-pointer ${
              popped
                ? 'scale-90 border border-black/5 bg-black/5 shadow-inner dark:border-white/5 dark:bg-white/5 opacity-45'
                : soundTexture === 'water'
                ? 'border-2 border-teal-300/80 bg-gradient-to-tr from-teal-400 to-cyan-300 shadow-md hover:scale-105 hover:shadow-teal-400/40'
                : soundTexture === 'crystal'
                ? 'border-2 border-purple-300/80 bg-gradient-to-tr from-purple-400 to-pink-300 shadow-md hover:scale-105 hover:shadow-purple-400/40'
                : 'border-2 border-sky-300/80 bg-gradient-to-tr from-sky-400 to-indigo-300 shadow-md hover:scale-105 hover:shadow-sky-400/40'
            }`}
          >
            {!popped ? (
              <span className="h-3 w-3 rounded-full bg-white/70 blur-[1px]" />
            ) : (
              <span className="font-mono-app text-[10px] text-sky-600 dark:text-sky-300">✓</span>
            )}
          </button>
        ))}
      </div>

      <p className="text-xs text-[hsl(var(--muted-foreground))]">
        {isEndless
          ? 'Endless Fidget Mode: Popped bubbles reform naturally after a few seconds.'
          : 'Tap or click each bubble to discharge physical stress.'}
      </p>
    </div>
  );
}

// ====================================================
// GAME 2: Breathe & Bloom (Enhanced Features)
// ====================================================
function LotusBreatheGame({
  onWin,
  onOpenInfo,
}: {
  onWin: () => void;
  onOpenInfo?: () => void;
}) {
  const [pattern, setPattern] = useState<'4-4' | '4-7-8' | '5-5'>('4-4');
  const [flowerStyle, setFlowerStyle] = useState<'lotus' | 'sunflower' | 'lavender'>('lotus');
  const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const [sec, setSec] = useState(4);
  const [petalsGrown, setPetalsGrown] = useState(0);
  const [ripples, setRipples] = useState<number[]>([]);
  const targetPetals = 8;

  // Breathing intervals based on chosen rhythm
  useEffect(() => {
    const cycleTime = pattern === '4-7-8' ? (phase === 'Inhale' ? 4 : phase === 'Hold' ? 7 : 8) : pattern === '5-5' ? 5 : 4;
    setSec(cycleTime);

    const timer = setInterval(() => {
      setSec(s => {
        if (s <= 1) {
          if (pattern === '4-7-8') {
            setPhase(p => (p === 'Inhale' ? 'Hold' : p === 'Hold' ? 'Exhale' : 'Inhale'));
          } else {
            setPhase(p => (p === 'Inhale' ? 'Exhale' : 'Inhale'));
          }
          return cycleTime;
        }
        return s - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, pattern]);

  const handleLotusTap = () => {
    playZenChime(petalsGrown, 'chime');
    setPetalsGrown(p => {
      const next = p + 1;
      if (next >= targetPetals) {
        setTimeout(() => onWin(), 600);
      }
      return next;
    });
    setRipples(r => [...r.slice(-4), Date.now()]);
  };

  const flowerColors = {
    lotus: 'from-pink-400 via-rose-300 to-indigo-300',
    sunflower: 'from-amber-400 via-yellow-300 to-emerald-300',
    lavender: 'from-indigo-400 via-purple-300 to-teal-300',
  }[flowerStyle];

  const flowerEmoji = {
    lotus: '🪷',
    sunflower: '🌻',
    lavender: '🪻',
  }[flowerStyle];

  return (
    <div className="flex flex-col items-center space-y-5">
      {/* Top Header Controls */}
      <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[hsl(var(--muted-foreground))]">
            Petals Bloomed: <strong className="text-emerald-600 dark:text-emerald-400">{petalsGrown} / {targetPetals}</strong>
          </span>
          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono-app font-bold text-emerald-800 dark:text-emerald-300">
            {phase} ({sec}s)
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onOpenInfo && (
            <button
              onClick={onOpenInfo}
              className="flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
            >
              <Info size={13} />
              <span>Info</span>
            </button>
          )}
        </div>
      </div>

      {/* Rhythm & Style Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 w-full p-2.5 rounded-2xl bg-[hsl(var(--muted)/0.4)] border border-[hsl(var(--border))] text-xs">
        {/* Breathing Rhythm */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-[hsl(var(--muted-foreground))]">Rhythm:</span>
          {(['4-4', '4-7-8', '5-5'] as const).map(p => (
            <button
              key={p}
              onClick={() => {
                setPattern(p);
                setPhase('Inhale');
              }}
              className={`px-2 py-0.5 rounded-lg transition cursor-pointer ${
                pattern === p
                  ? 'bg-emerald-500 text-white font-bold shadow-xs'
                  : 'bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
              }`}
            >
              {p === '4-4' ? '4-4 Equal' : p === '4-7-8' ? '4-7-8 Rest' : '5-5 Coherence'}
            </button>
          ))}
        </div>

        {/* Flower Visual Style */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-[hsl(var(--muted-foreground))]">Flower:</span>
          {(['lotus', 'sunflower', 'lavender'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFlowerStyle(f)}
              className={`px-2 py-0.5 rounded-lg capitalize transition cursor-pointer ${
                flowerStyle === f
                  ? 'bg-emerald-500 text-white font-bold shadow-xs'
                  : 'bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
              }`}
            >
              {f === 'lotus' ? '🪷 Lotus' : f === 'sunflower' ? '🌻 Sun' : '🪻 Lavender'}
            </button>
          ))}
        </div>
      </div>

      {/* Lotus Center Interactive Stage */}
      <div className="relative flex h-64 w-64 items-center justify-center">
        {/* Expanding Breathing Halo Ring */}
        <div
          className={`absolute rounded-full border-2 border-emerald-400/40 transition-all duration-[3000ms] ease-in-out ${
            phase === 'Inhale'
              ? 'h-60 w-60 scale-100 opacity-80'
              : phase === 'Hold'
              ? 'h-52 w-52 scale-95 opacity-60'
              : 'h-24 w-24 scale-75 opacity-30'
          }`}
        />

        {/* Tap Ripples */}
        {ripples.map(id => (
          <div
            key={id}
            className="pointer-events-none absolute h-56 w-56 animate-ping rounded-full border border-teal-400/60 opacity-60"
          />
        ))}

        {/* Flower Avatar & Tap Target */}
        <button
          onClick={handleLotusTap}
          className={`relative z-10 grid h-36 w-36 place-items-center rounded-full bg-gradient-to-tr ${flowerColors} p-3 shadow-xl transition-all duration-700 active:scale-95 cursor-pointer ${
            phase === 'Inhale' ? 'scale-110 shadow-pink-400/40 ring-4 ring-white/50' : 'scale-90 shadow-indigo-400/20'
          }`}
        >
          <div className="text-center text-white select-none">
            <span className="text-4xl animate-pulse">{flowerEmoji}</span>
            <p className="mt-1 font-mono-app text-[11px] font-bold uppercase tracking-widest drop-shadow-sm">
              Tap Harmony
            </p>
          </div>
        </button>
      </div>

      <div className="flex items-center gap-2 rounded-full bg-[hsl(var(--secondary)/.6)] px-4 py-2 text-xs text-[hsl(var(--muted-foreground))]">
        <Sparkles size={14} className="text-pink-500" />
        <span>Tap the bloom on each slow breath to harmonize mind & body (+10 XP at 8 petals).</span>
      </div>
    </div>
  );
}

// ====================================================
// GAME 3: Stress Cloud Dissolver (Enhanced Features)
// ====================================================
interface Cloud {
  id: number;
  text: string;
  affirmation: string;
  isCustom?: boolean;
}

const DEFAULT_CLOUDS: Cloud[] = [
  { id: 1, text: 'Exam Panic', affirmation: 'One topic at a time is all you need.' },
  { id: 2, text: 'Procrastination Loop', affirmation: 'A 5-minute start breaks any wall.' },
  { id: 3, text: 'Overthinking Spiral', affirmation: 'Thoughts are mental weather, not permanent facts.' },
  { id: 4, text: 'Imposter Syndrome', affirmation: 'You are worthy, capable, and continually learning.' },
  { id: 5, text: 'Peer Pressure', affirmation: 'Run your own race at your own sustainable pace.' },
  { id: 6, text: 'Fatigue & Doubt', affirmation: 'Rest is not wasted time; it is productive fuel for memory.' },
];

function StressCloudGame({
  onWin,
  onOpenInfo,
}: {
  onWin: () => void;
  onOpenInfo?: () => void;
}) {
  const [clouds, setClouds] = useState<Cloud[]>(DEFAULT_CLOUDS);
  const [clearedCount, setClearedCount] = useState(0);
  const [activeAffirmation, setActiveAffirmation] = useState<string | null>(null);
  const [skyAtmosphere, setSkyAtmosphere] = useState<'sunset' | 'starlight' | 'morning'>('sunset');
  const [customInput, setCustomInput] = useState('');
  const [isAddingWorry, setIsAddingWorry] = useState(false);

  const popCloud = (cloud: Cloud) => {
    playSynthSound(440 + clearedCount * 40, 'sine', 0.2, 0.15);
    setClouds(prev => prev.filter(c => c.id !== cloud.id));
    setClearedCount(c => c + 1);
    setActiveAffirmation(cloud.affirmation);

    if (clouds.length <= 1) {
      setTimeout(() => onWin(), 800);
    }
  };

  const handleAddCustomCloud = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    const newCloud: Cloud = {
      id: Date.now(),
      text: customInput.trim(),
      affirmation: `You acknowledged "${customInput.trim()}" and chose peace over panic. You are in control.`,
      isCustom: true,
    };
    setClouds(prev => [newCloud, ...prev]);
    setCustomInput('');
    setIsAddingWorry(false);
  };

  const skyBackgrounds = {
    sunset: 'from-amber-500/15 via-rose-500/10 to-indigo-500/15 border-rose-500/25',
    starlight: 'from-slate-900/40 via-indigo-950/30 to-purple-950/30 border-indigo-500/30',
    morning: 'from-sky-400/20 via-blue-400/10 to-teal-400/15 border-sky-400/25',
  }[skyAtmosphere];

  return (
    <div className="space-y-4">
      {/* Top Header Controls */}
      <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[hsl(var(--muted-foreground))]">
            Dissolved: <strong className="text-emerald-600 dark:text-emerald-400">{clearedCount}</strong> Clouds
          </span>
          <span className="text-[hsl(var(--ring))]">Tap each cloud to reveal truth</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddingWorry(!isAddingWorry)}
            className="flex items-center gap-1 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20 cursor-pointer"
          >
            <Plus size={13} />
            <span>Add My Worry</span>
          </button>

          {onOpenInfo && (
            <button
              onClick={onOpenInfo}
              className="flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
            >
              <Info size={13} />
              <span>Info</span>
            </button>
          )}
        </div>
      </div>

      {/* Sky Atmosphere Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 w-full p-2 rounded-2xl bg-[hsl(var(--muted)/0.4)] border border-[hsl(var(--border))] text-xs">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-[hsl(var(--muted-foreground))]">Sky Atmosphere:</span>
          {(['sunset', 'starlight', 'morning'] as const).map(sky => (
            <button
              key={sky}
              onClick={() => setSkyAtmosphere(sky)}
              className={`px-2.5 py-0.5 rounded-lg capitalize transition cursor-pointer ${
                skyAtmosphere === sky
                  ? 'bg-emerald-500 text-white font-bold shadow-xs'
                  : 'bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
              }`}
            >
              {sky === 'sunset' ? '🌅 Sunset' : sky === 'starlight' ? '🌌 Starlight' : '🌤️ Morning'}
            </button>
          ))}
        </div>

        <button
          onClick={() => {
            setClouds(DEFAULT_CLOUDS);
            setClearedCount(0);
            setActiveAffirmation(null);
          }}
          className="flex items-center gap-1 text-[11px] text-emerald-600 hover:underline cursor-pointer"
        >
          <RotateCcw size={11} /> Reset Clouds
        </button>
      </div>

      {/* Add Custom Worry Input Form */}
      {isAddingWorry && (
        <form onSubmit={handleAddCustomCloud} className="flex gap-2 p-3 rounded-2xl border border-indigo-500/30 bg-indigo-500/5 animate-in fade-in duration-200">
          <input
            type="text"
            value={customInput}
            onChange={e => setCustomInput(e.target.value)}
            placeholder="Type what is stressing you right now (e.g. Tomorrow's presentation)..."
            className="flex-1 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
            autoFocus
          />
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2 text-xs cursor-pointer shadow-xs"
          >
            Create Cloud
          </button>
        </form>
      )}

      {/* Floating Cloud Sky Arena */}
      <div className={`relative min-h-[220px] rounded-3xl border bg-gradient-to-b ${skyBackgrounds} p-5 transition-all duration-500`}>
        {clouds.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center text-center animate-in zoom-in-95 duration-300">
            <span className="text-5xl animate-bounce">☀️</span>
            <p className="mt-2 font-display text-2xl font-bold">The Sky is Completely Clear!</p>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">
              All mental clouds dissolved into peace and calm clarity.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {clouds.map(c => (
              <button
                key={c.id}
                onClick={() => popCloud(c)}
                className={`group flex flex-col items-center justify-center rounded-2xl border p-4 shadow-xs transition-all hover:scale-105 hover:shadow-lg cursor-pointer ${
                  c.isCustom
                    ? 'border-indigo-400 bg-indigo-500/10 hover:border-indigo-500'
                    : 'border-slate-300 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 hover:border-indigo-400'
                }`}
              >
                <span className="text-3xl transition group-hover:scale-125">☁️</span>
                <span className="mt-1 font-bold text-xs text-slate-800 dark:text-slate-100 text-center">
                  {c.text}
                </span>
                <span className="mt-0.5 font-mono-app text-[10px] text-indigo-500 group-hover:underline">
                  Tap to dissolve ✨
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Affirmation Card */}
      {activeAffirmation && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-center animate-in fade-in duration-300">
          <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
            ✨ "{activeAffirmation}"
          </p>
        </div>
      )}
    </div>
  );
}

// ====================================================
// GAME 4: Zen Sand & Pebble Garden (Enhanced Features)
// ====================================================
interface ZenPebble {
  x: number;
  y: number;
  radius: number;
  color: string;
}

function ZenSandGame({
  onWin,
  onOpenInfo,
}: {
  onWin: () => void;
  onOpenInfo?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokeCount, setStrokeCount] = useState(0);
  const [activeTool, setActiveTool] = useState<'rake' | 'stone' | 'smooth'>('rake');
  const [sandStyle, setSandStyle] = useState<'kyoto' | 'quartz' | 'volcanic'>('kyoto');
  const pebblesRef = useRef<ZenPebble[]>([]);

  const sandColors = {
    kyoto: { bg: '#f5efe6', grain: '#e6dcce', rake: '#c4b5a0', stroke: '#dcd0bf' },
    quartz: { bg: '#fafbfc', grain: '#ebeff2', rake: '#cbd5e1', stroke: '#e2e8f0' },
    volcanic: { bg: '#292524', grain: '#3a3431', rake: '#1c1917', stroke: '#44403c' },
  }[sandStyle];

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = sandColors.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Sand grain lines
    ctx.strokeStyle = sandColors.grain;
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.height; i += 12) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(canvas.width, i);
      ctx.stroke();
    }

    // Redraw pebbles
    pebblesRef.current.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 6, 0, Math.PI * 2);
      ctx.strokeStyle = sandColors.rake;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    });
  };

  useEffect(() => {
    initCanvas();
  }, [sandStyle]);

  const handlePointerDown = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    if (activeTool === 'stone') {
      // Place a smooth river stone
      const newPebble: ZenPebble = {
        x,
        y,
        radius: 10 + Math.random() * 6,
        color: sandStyle === 'volcanic' ? '#78716c' : '#475569',
      };
      pebblesRef.current.push(newPebble);
      playSynthSound(180, 'triangle', 0.1, 0.1);
      initCanvas();
      setStrokeCount(c => {
        const next = c + 1;
        if (next >= 10) setTimeout(() => onWin(), 500);
        return next;
      });
      return;
    }

    setIsDrawing(true);
    rake(e);
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    setStrokeCount(c => {
      const next = c + 1;
      if (next >= 10) setTimeout(() => onWin(), 500);
      return next;
    });
  };

  const rake = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing && e.type !== 'mousedown' && e.type !== 'touchstart') return;
    if (activeTool === 'stone') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    if (activeTool === 'smooth') {
      ctx.fillStyle = sandColors.bg;
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 3-prong wooden rake
      ctx.strokeStyle = sandColors.rake;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fillStyle = sandColors.stroke;
      ctx.fill();
    }

    playSynthSound(200 + Math.random() * 50, 'triangle', 0.04, 0.03);
  };

  const resetSand = () => {
    pebblesRef.current = [];
    initCanvas();
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      {/* Top Header Controls */}
      <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[hsl(var(--muted-foreground))]">
          Zen Strokes: <strong className="text-emerald-600 dark:text-emerald-400">{strokeCount} / 10</strong>
        </span>

        <div className="flex items-center gap-2">
          {onOpenInfo && (
            <button
              onClick={onOpenInfo}
              className="flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
            >
              <Info size={13} />
              <span>Info</span>
            </button>
          )}

          <button
            onClick={resetSand}
            className="flex items-center gap-1.5 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-1 text-xs hover:bg-[hsl(var(--muted))] cursor-pointer font-semibold"
          >
            <RotateCcw size={12} /> Smooth Canvas
          </button>
        </div>
      </div>

      {/* Tools & Mineral Palette */}
      <div className="flex flex-wrap items-center justify-between gap-2 w-full p-2.5 rounded-2xl bg-[hsl(var(--muted)/0.4)] border border-[hsl(var(--border))] text-xs">
        {/* Tool Selector */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-[hsl(var(--muted-foreground))]">Tool:</span>
          <button
            onClick={() => setActiveTool('rake')}
            className={`px-2.5 py-0.5 rounded-lg transition cursor-pointer ${
              activeTool === 'rake'
                ? 'bg-emerald-500 text-white font-bold shadow-xs'
                : 'bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
            }`}
          >
            🎋 3-Prong Rake
          </button>
          <button
            onClick={() => setActiveTool('stone')}
            className={`px-2.5 py-0.5 rounded-lg transition cursor-pointer ${
              activeTool === 'stone'
                ? 'bg-emerald-500 text-white font-bold shadow-xs'
                : 'bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
            }`}
          >
            🪨 River Stone
          </button>
          <button
            onClick={() => setActiveTool('smooth')}
            className={`px-2.5 py-0.5 rounded-lg transition cursor-pointer ${
              activeTool === 'smooth'
                ? 'bg-emerald-500 text-white font-bold shadow-xs'
                : 'bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
            }`}
          >
            🧹 Bamboo Broom
          </button>
        </div>

        {/* Sand Type */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-[hsl(var(--muted-foreground))]">Mineral:</span>
          {(['kyoto', 'quartz', 'volcanic'] as const).map(s => (
            <button
              key={s}
              onClick={() => setSandStyle(s)}
              className={`px-2 py-0.5 rounded-lg capitalize transition cursor-pointer ${
                sandStyle === s
                  ? 'bg-emerald-500 text-white font-bold shadow-xs'
                  : 'bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
              }`}
            >
              {s === 'kyoto' ? '🌾 Kyoto' : s === 'quartz' ? '⚪ Quartz' : '🖤 Volcanic'}
            </button>
          ))}
        </div>
      </div>

      {/* Canvas */}
      <div className="overflow-hidden rounded-3xl border-4 border-[#c7b299] dark:border-[#44403c] shadow-inner">
        <canvas
          ref={canvasRef}
          width={380}
          height={240}
          onMouseDown={handlePointerDown}
          onMouseMove={rake}
          onMouseUp={handlePointerUp}
          onTouchStart={handlePointerDown}
          onTouchMove={rake}
          onTouchEnd={handlePointerUp}
          className="cursor-crosshair touch-none"
        />
      </div>

      <p className="text-xs text-[hsl(var(--muted-foreground))]">
        {activeTool === 'stone'
          ? 'Click anywhere on the sand to place natural river pebbles.'
          : activeTool === 'smooth'
          ? 'Drag to gently sweep and even out sand areas.'
          : 'Drag your cursor or finger to rake soothing concentric zen curves.'}
      </p>
    </div>
  );
}

// ====================================================
// GAME 5: Harmonic Chime Flow (Enhanced Features)
// ====================================================
function ChimeMemoryGame({
  onWin,
  onOpenInfo,
}: {
  onWin: () => void;
  onOpenInfo?: () => void;
}) {
  const tones = [
    { color: 'bg-emerald-500 hover:bg-emerald-400', note: 261.63, label: 'Jade', key: 'C' },
    { color: 'bg-sky-500 hover:bg-sky-400', note: 293.66, label: 'Sky', key: 'D' },
    { color: 'bg-indigo-500 hover:bg-indigo-400', note: 329.63, label: 'Violet', key: 'E' },
    { color: 'bg-amber-500 hover:bg-amber-400', note: 392.00, label: 'Amber', key: 'G' },
    { color: 'bg-rose-500 hover:bg-rose-400', note: 440.00, label: 'Rose', key: 'A' },
    { color: 'bg-teal-500 hover:bg-teal-400', note: 523.25, label: 'Teal', key: 'C5' },
  ];

  const [mode, setMode] = useState<'memory' | 'free'>('memory');
  const [instrument, setInstrument] = useState<'chime' | 'bowl' | 'harp'>('chime');
  const [sequence, setSequence] = useState<number[]>([0, 1, 2]);
  const [userStep, setUserStep] = useState(0);
  const [isPlayingSeq, setIsPlayingSeq] = useState(false);
  const [activeTone, setActiveTone] = useState<number | null>(null);
  const [round, setRound] = useState(1);
  const [freeNotesCount, setFreeNotesCount] = useState(0);

  const playSequence = (seq: number[]) => {
    setIsPlayingSeq(true);
    setUserStep(0);
    seq.forEach((toneIdx, i) => {
      setTimeout(() => {
        setActiveTone(toneIdx);
        playZenChime(toneIdx, instrument);
        setTimeout(() => setActiveTone(null), 300);
        if (i === seq.length - 1) {
          setIsPlayingSeq(false);
        }
      }, i * 650);
    });
  };

  useEffect(() => {
    if (mode === 'memory') {
      playSequence(sequence);
    }
  }, [mode]);

  const handleToneClick = (idx: number) => {
    if (isPlayingSeq) return;
    playZenChime(idx, instrument);
    setActiveTone(idx);
    setTimeout(() => setActiveTone(null), 250);

    if (mode === 'free') {
      setFreeNotesCount(c => {
        const next = c + 1;
        if (next >= 12) setTimeout(() => onWin(), 600);
        return next;
      });
      return;
    }

    // Memory Flow mode
    if (sequence[userStep] === idx) {
      if (userStep + 1 === sequence.length) {
        if (round >= 3) {
          setTimeout(() => onWin(), 500);
        } else {
          const nextSeq = [...sequence, Math.floor(Math.random() * 4)];
          setSequence(nextSeq);
          setRound(r => r + 1);
          setTimeout(() => playSequence(nextSeq), 800);
        }
      } else {
        setUserStep(s => s + 1);
      }
    } else {
      // Gentle replay without punishment
      setTimeout(() => playSequence(sequence), 600);
    }
  };

  const activeTonesList = mode === 'free' ? tones : tones.slice(0, 4);

  return (
    <div className="flex flex-col items-center space-y-5">
      {/* Top Header Controls */}
      <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          {mode === 'memory' ? (
            <span className="font-semibold text-[hsl(var(--muted-foreground))]">
              Round <strong className="text-emerald-600 dark:text-emerald-400">{round} of 3</strong>
            </span>
          ) : (
            <span className="font-semibold text-[hsl(var(--muted-foreground))]">
              Harmonies Played: <strong className="text-emerald-600 dark:text-emerald-400">{freeNotesCount} / 12</strong>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {onOpenInfo && (
            <button
              onClick={onOpenInfo}
              className="flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
            >
              <Info size={13} />
              <span>Info</span>
            </button>
          )}

          {mode === 'memory' && (
            <button
              onClick={() => playSequence(sequence)}
              disabled={isPlayingSeq}
              className="flex items-center gap-1 rounded-xl border border-[hsl(var(--border))] px-3 py-1 text-xs hover:bg-[hsl(var(--muted))] cursor-pointer disabled:opacity-50 font-semibold"
            >
              <RotateCcw size={12} /> Replay Chimes
            </button>
          )}
        </div>
      </div>

      {/* Mode & Acoustic Instrument Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 w-full p-2.5 rounded-2xl bg-[hsl(var(--muted)/0.4)] border border-[hsl(var(--border))] text-xs">
        {/* Mode Toggle */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-[hsl(var(--muted-foreground))]">Mode:</span>
          <button
            onClick={() => setMode('memory')}
            className={`px-2.5 py-0.5 rounded-lg transition cursor-pointer ${
              mode === 'memory'
                ? 'bg-emerald-500 text-white font-bold shadow-xs'
                : 'bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
            }`}
          >
            🧠 Memory Flow
          </button>
          <button
            onClick={() => setMode('free')}
            className={`px-2.5 py-0.5 rounded-lg transition cursor-pointer ${
              mode === 'free'
                ? 'bg-emerald-500 text-white font-bold shadow-xs'
                : 'bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
            }`}
          >
            🎵 Free Meditation
          </button>
        </div>

        {/* Acoustic Style */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-[hsl(var(--muted-foreground))]">Tone:</span>
          {(['chime', 'bowl', 'harp'] as const).map(inst => (
            <button
              key={inst}
              onClick={() => setInstrument(inst)}
              className={`px-2 py-0.5 rounded-lg capitalize transition cursor-pointer ${
                instrument === inst
                  ? 'bg-emerald-500 text-white font-bold shadow-xs'
                  : 'bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
              }`}
            >
              {inst === 'chime' ? '🔔 Chimes' : inst === 'bowl' ? '🥣 Bowl' : '🌌 Harp'}
            </button>
          ))}
        </div>
      </div>

      {/* Chime Bell Pad Grid */}
      <div className={`grid gap-3.5 ${mode === 'free' ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {activeTonesList.map((t, i) => (
          <button
            key={i}
            onClick={() => handleToneClick(i)}
            disabled={mode === 'memory' && isPlayingSeq}
            className={`grid h-24 ${mode === 'free' ? 'w-24 sm:w-28' : 'w-28 sm:w-32'} place-items-center rounded-3xl font-display text-lg font-bold text-white shadow-md transition-all active:scale-90 cursor-pointer ${
              t.color
            } ${activeTone === i ? 'scale-105 ring-4 ring-white shadow-xl brightness-110' : 'opacity-90'}`}
          >
            <div className="text-center">
              <span>{t.label}</span>
              <span className="block text-[10px] font-mono-app font-normal opacity-75">{t.key}</span>
            </div>
          </button>
        ))}
      </div>

      <p className="text-xs text-[hsl(var(--muted-foreground))]">
        {mode === 'free'
          ? 'Free Meditation: Tap any harmonic bell to improvise relaxing soothing melodies.'
          : isPlayingSeq
          ? '🎵 Listen to the calm chime sequence...'
          : '✨ Repeat the chimes to sharpen gentle focus.'}
      </p>
    </div>
  );
}

// ====================================================
// MAIN GAMES HUB & CATALOG
// ====================================================
interface GameMetadata {
  id: string;
  title: string;
  category: string;
  duration: string;
  icon: string;
  description: string;
  component: (props: { onWin: () => void; onOpenInfo: () => void }) => ReactElement;
}

const ALL_GAMES: GameMetadata[] = [
  {
    id: 'bubble-wrap',
    title: 'Bubble Wrap Popper',
    category: 'Sensory Tactile',
    duration: '30 sec',
    icon: '🎈',
    description: 'Instant satisfying tactile pops with sound textures, breath sync, and endless fidget flow.',
    component: BubbleWrapGame,
  },
  {
    id: 'lotus-breathe',
    title: 'Breathe & Bloom',
    category: 'Rhythm & Breath',
    duration: '45 sec',
    icon: '🪷',
    description: 'Harmonic lotus flower. Select 4-4, 4-7-8, or 5-5 breath patterns to bloom petals with chimes.',
    component: LotusBreatheGame,
  },
  {
    id: 'stress-clouds',
    title: 'Stress Cloud Dissolver',
    category: 'Cognitive Reset',
    duration: '30 sec',
    icon: '☁️',
    description: 'Pop floating anxiety thoughts into sparks or type custom worries to reveal grounding truths.',
    component: StressCloudGame,
  },
  {
    id: 'zen-sand',
    title: 'Zen Sand Rake',
    category: 'Meditative Art',
    duration: '45 sec',
    icon: '🎋',
    description: 'Rake calm concentric lines into Kyoto, quartz, or volcanic sand with river stones & bamboo brooms.',
    component: ZenSandGame,
  },
  {
    id: 'chime-memory',
    title: 'Harmonic Chime Flow',
    category: 'Gentle Focus',
    duration: '45 sec',
    icon: '🔔',
    description: 'Soft harmonic bells with Memory Recall flow or Free Pentatonic Meditation instrument.',
    component: ChimeMemoryGame,
  },
];

export function Games({ onAwardXp }: { onAwardXp?: (xp: number) => void }) {
  const [selectedGame, setSelectedGame] = useState<GameMetadata | null>(null);
  const [gameWon, setGameWon] = useState(false);
  const [xpClaimed, setXpClaimed] = useState(false);
  const [infoGameId, setInfoGameId] = useState<string | null>(null);
  const [showHubInfo, setShowHubInfo] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('All');

  const categories = ['All', 'Sensory Tactile', 'Rhythm & Breath', 'Cognitive Reset', 'Meditative Art', 'Gentle Focus'];

  const filteredGames = useMemo(() => {
    if (filterCategory === 'All') return ALL_GAMES;
    return ALL_GAMES.filter(g => g.category.toLowerCase().includes(filterCategory.toLowerCase()));
  }, [filterCategory]);

  const handleWin = () => {
    setGameWon(true);
    if (!xpClaimed && onAwardXp) {
      onAwardXp(10);
      setXpClaimed(true);
    }
  };

  const closeGame = () => {
    setSelectedGame(null);
    setGameWon(false);
    setXpClaimed(false);
  };

  const ActiveComponent = selectedGame?.component;
  const currentInfo = infoGameId ? GAME_INFOS[infoGameId] || null : null;

  return (
    <div className="space-y-6">
      {/* Game Info Modal */}
      <GameInfoModal info={currentInfo} onClose={() => setInfoGameId(null)} />

      {/* Global Hub Info Modal */}
      {showHubInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl rounded-3xl border border-emerald-500/30 bg-[hsl(var(--card)/0.98)] p-6 md:p-8 shadow-2xl backdrop-blur-xl animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowHubInfo(false)}
              className="absolute top-5 right-5 grid h-8 w-8 place-items-center rounded-full text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-3 border-b border-[hsl(var(--border))] pb-4">
              <span className="text-3xl select-none">🌱</span>
              <div>
                <span className="font-mono-app text-xs uppercase font-bold text-emerald-600 dark:text-emerald-400">
                  Stress Escape Core Philosophy
                </span>
                <h3 className="font-display text-2xl font-bold">Why Our Games Are Different</h3>
              </div>
            </div>

            <div className="mt-4 space-y-3.5 text-xs text-[hsl(var(--foreground))]">
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 leading-relaxed font-medium text-emerald-900 dark:text-emerald-200">
                "Our games are designed as <strong>decompression rituals</strong>, not addictive slot machines. Every interaction is built on neuroscience to release somatic stress, reset working memory, and return you to clarity."
              </div>

              <div className="space-y-2">
                <div className="flex items-start gap-2.5">
                  <span className="text-base select-none">🛡️</span>
                  <div>
                    <strong>No Stressful Timers or Failure Screens:</strong>
                    <p className="text-[hsl(var(--muted-foreground))]">You cannot "lose". Games move at your natural pace with gentle resets.</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <span className="text-base select-none">🎧</span>
                  <div>
                    <strong>Harmonic Acoustic Feedback:</strong>
                    <p className="text-[hsl(var(--muted-foreground))]">Web Audio chimes synthesize pure pentatonic and sine tones that calm the auditory cortex.</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <span className="text-base select-none">⏱️</span>
                  <div>
                    <strong>Micro-Doses (30–60 Seconds):</strong>
                    <p className="text-[hsl(var(--muted-foreground))]">Quick enough to fit into short study breaks without derailing your schedule.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-[hsl(var(--border))] flex justify-end">
              <button
                onClick={() => setShowHubInfo(false)}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2 text-xs shadow-md shadow-emerald-600/20 cursor-pointer"
              >
                Got It! Back to Hub
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hub Top Bar: Principles Banner & Info Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-emerald-500/25 bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent p-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white/90 dark:bg-slate-900/90 text-2xl shadow-inner border border-emerald-500/20">
            🎮
          </span>
          <div>
            <h3 className="font-display text-base font-bold text-[hsl(var(--foreground))]">
              Mindful De-Stress Arcade
            </h3>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">
              Non-addictive, therapeutic mini-games honoring your mental peace.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowHubInfo(true)}
          className="flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-emerald-500/35 bg-white/80 dark:bg-slate-900/80 px-3.5 py-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300 shadow-xs hover:bg-emerald-500/10 cursor-pointer transition"
        >
          <Info size={14} className="text-emerald-600" />
          <span>Mindful Principles & Info</span>
        </button>
      </div>

      {/* Active Game Modal / Stage */}
      {selectedGame && ActiveComponent && (
        <div className="rounded-3xl border border-[hsl(var(--ring))] bg-[hsl(var(--card))] p-6 md:p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[hsl(var(--border))] pb-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{selectedGame.icon}</span>
              <div>
                <span className="font-mono-app text-xs uppercase tracking-widest text-[hsl(var(--ring))]">
                  {selectedGame.category} · {selectedGame.duration}
                </span>
                <h3 className="font-display text-2xl md:text-3xl font-bold">{selectedGame.title}</h3>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setInfoGameId(selectedGame.id)}
                className="flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer transition"
                title="View game science and instructions"
              >
                <Info size={14} />
                <span>Info & Science</span>
              </button>

              <button
                onClick={closeGame}
                className="rounded-xl border border-[hsl(var(--border))] px-3 py-1.5 text-xs font-semibold hover:bg-[hsl(var(--muted))] cursor-pointer transition"
              >
                Exit Game
              </button>
            </div>
          </div>

          {!gameWon ? (
            <ActiveComponent onWin={handleWin} onOpenInfo={() => setInfoGameId(selectedGame.id)} />
          ) : (
            <div className="flex flex-col items-center py-6 text-center animate-in zoom-in-95 duration-200">
              <span className="text-5xl animate-bounce">🎉</span>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-4 py-1 font-mono-app text-xs font-bold text-amber-600 dark:text-amber-400">
                <Trophy size={14} /> Stress Relieved! (+10 XP)
              </div>
              <h4 className="mt-2 font-display text-3xl font-bold">Mind Reset Complete!</h4>
              <p className="mt-1 max-w-sm text-sm text-[hsl(var(--muted-foreground))]">
                Great job taking a mindful pause. You've grounded your nervous system and are ready to tackle what’s next with fresh clarity.
              </p>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setGameWon(false)}
                  className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-5 py-2.5 text-sm font-semibold hover:bg-[hsl(var(--muted))] cursor-pointer transition"
                >
                  Play Again
                </button>
                <button
                  onClick={closeGame}
                  className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 hover:opacity-95 cursor-pointer transition"
                >
                  Back to Games Hub
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Category Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`whitespace-nowrap rounded-xl px-3.5 py-1.5 font-medium transition cursor-pointer ${
              filterCategory === cat
                ? 'bg-emerald-600 text-white font-bold shadow-xs'
                : 'border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Games Catalog Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredGames.map(game => (
          <div
            key={game.id}
            className="group relative flex flex-col justify-between rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-lg"
          >
            <div>
              <div className="flex items-start justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[hsl(var(--secondary))] text-2xl shadow-inner transition group-hover:scale-110">
                  {game.icon}
                </span>

                <div className="flex items-center gap-1.5">
                  {/* Game Info Icon Button on Card */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setInfoGameId(game.id);
                    }}
                    className="grid h-7 w-7 place-items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer transition"
                    title={`About ${game.title} & Science`}
                  >
                    <Info size={13} />
                  </button>

                  <span className="inline-flex items-center gap-1 rounded-full bg-[hsl(var(--muted))] px-2.5 py-1 font-mono-app text-[11px] text-[hsl(var(--muted-foreground))]">
                    <Clock size={12} /> {game.duration}
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <span className="font-mono-app text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold">
                  {game.category}
                </span>
                <h3 className="font-display text-2xl font-bold">{game.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
                  {game.description}
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedGame(game);
                setGameWon(false);
                setXpClaimed(false);
              }}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[hsl(var(--secondary))] py-2.5 text-xs font-semibold text-[hsl(var(--foreground))] transition group-hover:bg-gradient-to-r group-hover:from-emerald-600 group-hover:to-teal-600 group-hover:text-white cursor-pointer shadow-xs"
            >
              <Gamepad2 size={15} /> Play {game.title}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GamesPage() {
  const { request, refresh } = useData();
  const handleAwardXp = async (xp: number) => {
    try {
      await request('/api/wellness-completions', {
        method: 'POST',
        body: JSON.stringify({ feedbackMood: `Mini-game completed (+${xp} XP)` }),
      });
      await refresh();
    } catch {}
  };
  return (
    <AppShell>
      <PageHeading
        eyebrow="30–60 Sec Decompress"
        title="Mindful Mini-Games"
        description="Quick, satisfying interactive games to discharge anxiety, reset working memory, and restore mental clarity."
      />
      <Games onAwardXp={handleAwardXp} />
    </AppShell>
  );
}

export default Games;
