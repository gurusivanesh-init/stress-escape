import { useState, useEffect, useRef, type ReactElement } from 'react';
import {
  Gamepad2, Sparkles, RotateCcw, Volume2, VolumeX, Award,
  ArrowRight, Heart, Zap, CheckCircle2, Trophy, Clock
} from 'lucide-react';

// Web Audio synthesizer for tactile sounds
function playSynthSound(freq: number, type: OscillatorType = 'sine', duration = 0.15, vol = 0.1) {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {}
}

function playPopSound() {
  const pitch = 350 + Math.random() * 250;
  playSynthSound(pitch, 'triangle', 0.08, 0.15);
}

function playZenChime(index = 0) {
  const notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25]; // C, D, E, G, A, C5
  const note = notes[index % notes.length];
  playSynthSound(note, 'sine', 0.6, 0.12);
}

// ----------------------------------------------------
// GAME 1: Bubble Wrap Popper
// ----------------------------------------------------
function BubbleWrapGame({ onWin }: { onWin: () => void }) {
  const total = 36;
  const [bubbles, setBubbles] = useState<boolean[]>(Array(total).fill(false));
  const [popsCount, setPopsCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const comboTimerRef = useRef<number | null>(null);

  const popBubble = (idx: number) => {
    if (bubbles[idx]) return;
    const next = [...bubbles];
    next[idx] = true;
    setBubbles(next);
    setPopsCount(c => c + 1);
    setCombo(c => c + 1);
    playPopSound();

    if (comboTimerRef.current) clearTimeout(comboTimerRef.current);
    comboTimerRef.current = window.setTimeout(() => setCombo(0), 1200);

    // If all popped
    if (next.every(b => b)) {
      setTimeout(() => onWin(), 400);
    }
  };

  const popAll = () => {
    setBubbles(Array(total).fill(true));
    setPopsCount(c => c + total);
    setCombo(total);
    for (let i = 0; i < 6; i++) {
      setTimeout(() => playPopSound(), i * 60);
    }
    setTimeout(() => onWin(), 600);
  };

  const reset = () => {
    setBubbles(Array(total).fill(false));
    setCombo(0);
  };

  return (
    <div className="flex flex-col items-center space-y-5">
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-mono-app text-sm font-bold text-[hsl(var(--ring))]">
            Pops: {popsCount}
          </span>
          {combo > 3 && (
            <span className="animate-bounce rounded-full bg-amber-500/20 px-2.5 py-0.5 font-mono-app text-xs font-bold text-amber-600 dark:text-amber-400">
              🔥 {combo}x Combo!
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={popAll}
            className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-600 hover:bg-amber-500/20 dark:text-amber-400 cursor-pointer"
          >
            ⚡ Mega Burst All
          </button>
          <button
            onClick={reset}
            className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-1.5 text-xs font-semibold hover:bg-[hsl(var(--muted))] cursor-pointer"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* Bubble Grid */}
      <div className="grid grid-cols-6 gap-3 rounded-3xl border border-[hsl(var(--border))] bg-gradient-to-b from-sky-500/10 to-indigo-500/10 p-6 shadow-inner">
        {bubbles.map((popped, i) => (
          <button
            key={i}
            onClick={() => popBubble(i)}
            className={`relative grid h-12 w-12 place-items-center rounded-2xl transition-all duration-150 active:scale-90 cursor-pointer ${
              popped
                ? 'scale-90 border border-black/5 bg-black/5 shadow-inner dark:border-white/5 dark:bg-white/5 opacity-50'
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
        Tap or click each bubble to discharge physical stress.
      </p>
    </div>
  );
}

// ----------------------------------------------------
// GAME 2: Breathe & Bloom (Lotus Tap)
// ----------------------------------------------------
function LotusBreatheGame({ onWin }: { onWin: () => void }) {
  const [phase, setPhase] = useState<'Inhale' | 'Exhale'>('Inhale');
  const [petalsGrown, setPetalsGrown] = useState(0);
  const [ripples, setRipples] = useState<number[]>([]);
  const targetPetals = 8;

  useEffect(() => {
    const timer = setInterval(() => {
      setPhase(p => (p === 'Inhale' ? 'Exhale' : 'Inhale'));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const handleLotusTap = () => {
    playZenChime(petalsGrown);
    setPetalsGrown(p => {
      const next = p + 1;
      if (next >= targetPetals) {
        setTimeout(() => onWin(), 600);
      }
      return next;
    });
    setRipples(r => [...r.slice(-4), Date.now()]);
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="flex w-full items-center justify-between text-xs font-semibold text-[hsl(var(--muted-foreground))]">
        <span>Petals Bloomed: {petalsGrown} / {targetPetals}</span>
        <span className="font-mono-app text-sm uppercase text-[hsl(var(--ring))]">
          {phase === 'Inhale' ? '🌸 Breath In' : '🍃 Breath Out'}
        </span>
      </div>

      {/* Lotus Center Interactive Stage */}
      <div className="relative flex h-64 w-64 items-center justify-center">
        {/* Expanding Ring */}
        <div
          className={`absolute rounded-full border-2 border-pink-400/40 transition-all duration-[4000ms] ease-in-out ${
            phase === 'Inhale' ? 'h-60 w-60 scale-100 opacity-80' : 'h-24 w-24 scale-75 opacity-30'
          }`}
        />

        {/* Tap Ripples */}
        {ripples.map(id => (
          <div
            key={id}
            className="pointer-events-none absolute h-56 w-56 animate-ping rounded-full border border-teal-400/60 opacity-60"
          />
        ))}

        {/* Tap button & Flower Avatar */}
        <button
          onClick={handleLotusTap}
          className={`relative z-10 grid h-36 w-36 place-items-center rounded-full bg-gradient-to-tr from-pink-400 via-rose-300 to-indigo-300 p-3 shadow-xl transition-all duration-700 active:scale-95 cursor-pointer ${
            phase === 'Inhale' ? 'scale-110 shadow-pink-400/50' : 'scale-90 shadow-indigo-400/30'
          }`}
        >
          <div className="text-center text-white">
            <span className="text-3xl">🪷</span>
            <p className="mt-1 font-mono-app text-[11px] font-bold uppercase tracking-widest drop-shadow-sm">
              Tap Harmony
            </p>
          </div>
        </button>
      </div>

      <div className="flex items-center gap-2 rounded-full bg-[hsl(var(--secondary)/.6)] px-4 py-2 text-xs text-[hsl(var(--muted-foreground))]">
        <Sparkles size={14} className="text-pink-500" />
        <span>Tap the blooming lotus to chime harmonic frequencies and synchronize breath.</span>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// GAME 3: Stress Cloud Dissolver
// ----------------------------------------------------
interface Cloud {
  id: number;
  text: string;
  x: number;
  y: number;
  affirmation: string;
}

const CLOUD_DATA = [
  { text: 'Exam Panic', affirmation: 'One topic at a time is all you need.' },
  { text: 'Procrastination Loop', affirmation: 'A 5-minute start breaks any wall.' },
  { text: 'Overthinking', affirmation: 'Thoughts are not facts. Breathe.' },
  { text: 'Imposter Syndrome', affirmation: 'You are worthy, capable, and learning.' },
  { text: 'Peer Pressure', affirmation: 'Run your own race at your own pace.' },
  { text: 'Fatigue & Doubt', affirmation: 'Rest is productive fuel for memory.' },
];

function StressCloudGame({ onWin }: { onWin: () => void }) {
  const [clouds, setClouds] = useState<Cloud[]>(() =>
    CLOUD_DATA.map((c, i) => ({
      id: i,
      text: c.text,
      x: (i % 3) * 32 + 5,
      y: Math.floor(i / 3) * 45 + 10,
      affirmation: c.affirmation,
    }))
  );
  const [clearedCount, setClearedCount] = useState(0);
  const [activeAffirmation, setActiveAffirmation] = useState<string | null>(null);

  const popCloud = (cloud: Cloud) => {
    playSynthSound(440 + clearedCount * 40, 'sine', 0.2, 0.15);
    setClouds(prev => prev.filter(c => c.id !== cloud.id));
    setClearedCount(c => c + 1);
    setActiveAffirmation(cloud.affirmation);

    if (clouds.length <= 1) {
      setTimeout(() => onWin(), 800);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-semibold text-[hsl(var(--muted-foreground))]">
        <span>Dissolved: {clearedCount} / {CLOUD_DATA.length} Clouds</span>
        <span className="text-[hsl(var(--ring))]">Tap each cloud to reveal truth</span>
      </div>

      {/* Floating Cloud Arena */}
      <div className="relative min-h-[220px] rounded-3xl border border-[hsl(var(--border))] bg-gradient-to-b from-sky-400/10 via-indigo-400/5 to-purple-500/10 p-4">
        {clouds.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center text-center">
            <span className="text-4xl">☀️</span>
            <p className="mt-2 font-display text-xl">The Sky is Clear!</p>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Mental clouds dissolved.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {clouds.map(c => (
              <button
                key={c.id}
                onClick={() => popCloud(c)}
                className="group flex flex-col items-center justify-center rounded-2xl border border-slate-300/60 bg-white/80 p-4 shadow-sm backdrop-blur-sm transition-all hover:scale-105 hover:border-indigo-400 hover:shadow-indigo-300/40 dark:border-slate-700 dark:bg-slate-800/80 cursor-pointer"
              >
                <span className="text-2xl transition group-hover:scale-125">☁️</span>
                <span className="mt-1 font-semibold text-xs text-slate-700 dark:text-slate-200">
                  {c.text}
                </span>
                <span className="mt-0.5 font-mono-app text-[10px] text-indigo-500">Tap to dissolve</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {activeAffirmation && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-center">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            ✨ "{activeAffirmation}"
          </p>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// GAME 4: Zen Sand & Pebble Garden
// ----------------------------------------------------
function ZenSandGame({ onWin }: { onWin: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokeCount, setStrokeCount] = useState(0);

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#f5efe6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle sand grain lines
    ctx.strokeStyle = '#e6dcce';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.height; i += 12) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(canvas.width, i);
      ctx.stroke();
    }
  };

  useEffect(() => {
    initCanvas();
  }, []);

  const startRaking = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    rake(e);
  };

  const stopRaking = () => {
    setIsDrawing(false);
    setStrokeCount(c => {
      const next = c + 1;
      if (next >= 10) setTimeout(() => onWin(), 500);
      return next;
    });
  };

  const rake = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing && e.type !== 'mousedown' && e.type !== 'touchstart') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.strokeStyle = '#c4b5a0';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#dcd0bf';
    ctx.fill();

    playSynthSound(200 + Math.random() * 50, 'triangle', 0.04, 0.03);
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="flex w-full items-center justify-between text-xs font-semibold text-[hsl(var(--muted-foreground))]">
        <span>Zen Rakes: {strokeCount} / 10</span>
        <button
          onClick={initCanvas}
          className="flex items-center gap-1.5 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-1 text-xs hover:bg-[hsl(var(--muted))] cursor-pointer"
        >
          <RotateCcw size={12} /> Smooth Sand
        </button>
      </div>

      <div className="overflow-hidden rounded-3xl border-4 border-[#c7b299] shadow-inner">
        <canvas
          ref={canvasRef}
          width={380}
          height={240}
          onMouseDown={startRaking}
          onMouseMove={rake}
          onMouseUp={stopRaking}
          onTouchStart={startRaking}
          onTouchMove={rake}
          onTouchEnd={stopRaking}
          className="cursor-crosshair touch-none"
        />
      </div>

      <p className="text-xs text-[hsl(var(--muted-foreground))]">
        Drag your cursor or finger across the sand to rake soothing zen curves.
      </p>
    </div>
  );
}

// ----------------------------------------------------
// GAME 5: Harmonic Chime Memory Flow
// ----------------------------------------------------
function ChimeMemoryGame({ onWin }: { onWin: () => void }) {
  const tones = [
    { color: 'bg-emerald-400 hover:bg-emerald-300', note: 261.63, label: 'Jade' },
    { color: 'bg-sky-400 hover:bg-sky-300', note: 329.63, label: 'Sky' },
    { color: 'bg-indigo-400 hover:bg-indigo-300', note: 392.00, label: 'Violet' },
    { color: 'bg-amber-400 hover:bg-amber-300', note: 523.25, label: 'Amber' },
  ];

  const [sequence, setSequence] = useState<number[]>([0, 1, 2]);
  const [userStep, setUserStep] = useState(0);
  const [isPlayingSeq, setIsPlayingSeq] = useState(false);
  const [activeTone, setActiveTone] = useState<number | null>(null);
  const [round, setRound] = useState(1);

  const playSequence = (seq: number[]) => {
    setIsPlayingSeq(true);
    setUserStep(0);
    seq.forEach((toneIdx, i) => {
      setTimeout(() => {
        setActiveTone(toneIdx);
        playSynthSound(tones[toneIdx].note, 'sine', 0.4, 0.15);
        setTimeout(() => setActiveTone(null), 300);
        if (i === seq.length - 1) {
          setIsPlayingSeq(false);
        }
      }, i * 600);
    });
  };

  useEffect(() => {
    playSequence(sequence);
  }, []);

  const handleToneClick = (idx: number) => {
    if (isPlayingSeq) return;
    playSynthSound(tones[idx].note, 'sine', 0.3, 0.15);
    setActiveTone(idx);
    setTimeout(() => setActiveTone(null), 200);

    if (sequence[userStep] === idx) {
      if (userStep + 1 === sequence.length) {
        if (round >= 3) {
          setTimeout(() => onWin(), 500);
        } else {
          // Next round
          const nextSeq = [...sequence, Math.floor(Math.random() * 4)];
          setSequence(nextSeq);
          setRound(r => r + 1);
          setTimeout(() => playSequence(nextSeq), 800);
        }
      } else {
        setUserStep(s => s + 1);
      }
    } else {
      // Mistake: replay gently without punishment
      setTimeout(() => playSequence(sequence), 500);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="flex w-full items-center justify-between text-xs font-semibold text-[hsl(var(--muted-foreground))]">
        <span>Round {round} of 3</span>
        <button
          onClick={() => playSequence(sequence)}
          disabled={isPlayingSeq}
          className="flex items-center gap-1 rounded-xl border border-[hsl(var(--border))] px-3 py-1 text-xs hover:bg-[hsl(var(--muted))] cursor-pointer disabled:opacity-50"
        >
          <RotateCcw size={12} /> Replay Chimes
        </button>
      </div>

      {/* 4 Chime Bells */}
      <div className="grid grid-cols-2 gap-4">
        {tones.map((t, i) => (
          <button
            key={i}
            onClick={() => handleToneClick(i)}
            disabled={isPlayingSeq}
            className={`grid h-24 w-24 place-items-center rounded-3xl font-display text-lg font-bold text-white shadow-md transition-all active:scale-90 cursor-pointer ${
              t.color
            } ${activeTone === i ? 'scale-105 ring-4 ring-white shadow-xl' : 'opacity-90'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <p className="text-xs text-[hsl(var(--muted-foreground))]">
        {isPlayingSeq ? '🎵 Listen to the calm chime sequence...' : '✨ Repeat the chimes to sharpen gentle focus.'}
      </p>
    </div>
  );
}

// ----------------------------------------------------
// MAIN GAMES HUB
// ----------------------------------------------------
interface GameMetadata {
  id: string;
  title: string;
  category: string;
  duration: string;
  icon: string;
  description: string;
  component: (props: { onWin: () => void }) => ReactElement;
}

const ALL_GAMES: GameMetadata[] = [
  {
    id: 'bubble-wrap',
    title: 'Bubble Wrap Popper',
    category: 'Sensory Tactile',
    duration: '30 sec',
    icon: '🎈',
    description: 'Instant satisfying tactile pops with combos to decompress mental strain.',
    component: BubbleWrapGame,
  },
  {
    id: 'lotus-breathe',
    title: 'Breathe & Bloom',
    category: 'Rhythm & Breath',
    duration: '45 sec',
    icon: '🪷',
    description: 'Harmonic lotus rhythm flower. Tap to synchronize breath with expanding ripples.',
    component: LotusBreatheGame,
  },
  {
    id: 'stress-clouds',
    title: 'Stress Cloud Dissolver',
    category: 'Cognitive Reset',
    duration: '30 sec',
    icon: '☁️',
    description: 'Pop floating anxiety thoughts into sparks to uncover empowering truths.',
    component: StressCloudGame,
  },
  {
    id: 'zen-sand',
    title: 'Zen Sand Rake',
    category: 'Meditative Art',
    duration: '45 sec',
    icon: '🎋',
    description: 'Rake calm concentric lines into warm sand to soothe scattered thoughts.',
    component: ZenSandGame,
  },
  {
    id: 'chime-memory',
    title: 'Harmonic Chime Flow',
    category: 'Gentle Focus',
    duration: '45 sec',
    icon: '🔔',
    description: 'Soft harmonic bells that gently refocus working memory without pressure.',
    component: ChimeMemoryGame,
  },
];

export function Games({ onAwardXp }: { onAwardXp?: (xp: number) => void }) {
  const [selectedGame, setSelectedGame] = useState<GameMetadata | null>(null);
  const [gameWon, setGameWon] = useState(false);
  const [xpClaimed, setXpClaimed] = useState(false);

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

  return (
    <div className="space-y-6">
      {/* Active Game Modal / Stage */}
      {selectedGame && ActiveComponent && (
        <div className="rounded-3xl border border-[hsl(var(--ring))] bg-[hsl(var(--card))] p-6 md:p-8 shadow-lg">
          <div className="mb-6 flex items-center justify-between border-b border-[hsl(var(--border))] pb-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{selectedGame.icon}</span>
              <div>
                <span className="font-mono-app text-xs uppercase tracking-widest text-[hsl(var(--ring))]">
                  {selectedGame.category} · {selectedGame.duration}
                </span>
                <h3 className="font-display text-2xl md:text-3xl">{selectedGame.title}</h3>
              </div>
            </div>
            <button
              onClick={closeGame}
              className="rounded-xl border border-[hsl(var(--border))] px-3 py-1.5 text-xs font-semibold hover:bg-[hsl(var(--muted))] cursor-pointer"
            >
              Exit Game
            </button>
          </div>

          {!gameWon ? (
            <ActiveComponent onWin={handleWin} />
          ) : (
            <div className="flex flex-col items-center py-6 text-center">
              <span className="text-5xl animate-bounce">🎉</span>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-4 py-1 font-mono-app text-xs font-bold text-amber-600 dark:text-amber-400">
                <Trophy size={14} /> Stress Relieved! (+10 XP)
              </div>
              <h4 className="mt-2 font-display text-3xl">Mind Reset Complete!</h4>
              <p className="mt-1 max-w-sm text-sm text-[hsl(var(--muted-foreground))]">
                Great job taking a mindful break. You're ready to jump back into your tasks with fresh clarity.
              </p>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setGameWon(false)}
                  className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-5 py-2.5 text-sm font-semibold hover:bg-[hsl(var(--muted))] cursor-pointer"
                >
                  Play Again
                </button>
                <button
                  onClick={closeGame}
                  className="rounded-2xl bg-[hsl(var(--primary))] px-6 py-2.5 text-sm font-semibold text-[hsl(var(--primary-foreground))] hover:opacity-90 cursor-pointer"
                >
                  Back to Games Hub
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Games Catalog Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {ALL_GAMES.map(game => (
          <div
            key={game.id}
            className="group relative flex flex-col justify-between rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[hsl(var(--ring))] hover:shadow-md"
          >
            <div>
              <div className="flex items-start justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[hsl(var(--secondary))] text-2xl shadow-inner transition group-hover:scale-110">
                  {game.icon}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[hsl(var(--muted))] px-2.5 py-1 font-mono-app text-[11px] text-[hsl(var(--muted-foreground))]">
                  <Clock size={12} /> {game.duration}
                </span>
              </div>

              <div className="mt-4">
                <span className="font-mono-app text-[10px] uppercase tracking-wider text-[hsl(var(--ring))]">
                  {game.category}
                </span>
                <h3 className="font-display text-2xl">{game.title}</h3>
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
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[hsl(var(--secondary))] py-2.5 text-xs font-semibold text-[hsl(var(--foreground))] transition group-hover:bg-[hsl(var(--primary))] group-hover:text-[hsl(var(--primary-foreground))] cursor-pointer"
            >
              <Gamepad2 size={15} /> Play {game.title}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Games;
