import { useState, useEffect, useRef, FormEvent, useMemo } from 'react';
import {
  Sparkles,
  Flame,
  Search,
  BookOpen,
  Coffee,
  Lightbulb,
  Users,
  CheckCircle2,
  Trash2,
  X,
  Zap,
  RotateCcw,
  Volume2,
  VolumeX,
  Award,
  Layers,
  HelpCircle,
  Eye,
  ChevronRight,
  ShieldCheck,
  Send,
  Wand2,
  Info,
  Brain,
  Compass,
  Check,
  Heart,
  Sprout,
  Droplets,
  Sun,
  Moon,
  CloudRain,
  Flower2,
} from 'lucide-react';
import { Sprouty, SproutyMood } from '@/components/sprouty';
import { AppShell } from '@/components/layout/AppShell';
import { useData } from '@/context/DataContext';

export interface SparkItem {
  id: string;
  text: string;
  category: 'study' | 'relief' | 'breakthrough' | 'connection' | 'habit';
  date: string;
  timestamp: number;
  glows?: number;
}

interface PhysicsOrb {
  id: string;
  spark: SparkItem;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hue: number;
  color: string;
  pulsePhase: number;
}

const CATEGORIES = [
  {
    key: 'study',
    label: 'Study Ember',
    badge: 'Study Win',
    icon: BookOpen,
    color: '#10b981', // emerald-500
    bgClass: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400',
    glowHex: '#34d399',
    hue: 155,
  },
  {
    key: 'relief',
    label: 'Calm Ripple',
    badge: 'Rest & Relief',
    icon: Coffee,
    color: '#0ea5e9', // sky-500
    bgClass: 'from-sky-500/20 to-blue-500/10 border-sky-500/30 text-sky-600 dark:text-sky-400',
    glowHex: '#38bdf8',
    hue: 199,
  },
  {
    key: 'breakthrough',
    label: 'Flash Bolt',
    badge: 'Breakthrough',
    icon: Lightbulb,
    color: '#f59e0b', // amber-500
    bgClass: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400',
    glowHex: '#fbbf24',
    hue: 45,
  },
  {
    key: 'connection',
    label: 'Peer Star',
    badge: 'Peer Support',
    icon: Users,
    color: '#a855f7', // purple-500
    bgClass: 'from-purple-500/20 to-indigo-500/10 border-purple-500/30 text-purple-600 dark:text-purple-400',
    glowHex: '#c084fc',
    hue: 270,
  },
  {
    key: 'habit',
    label: 'Habit Blossom',
    badge: 'Habit Kept',
    icon: CheckCircle2,
    color: '#14b8a6', // teal-500
    bgClass: 'from-teal-500/20 to-emerald-500/10 border-teal-500/30 text-teal-600 dark:text-teal-400',
    glowHex: '#2dd4bf',
    hue: 174,
  },
] as const;

type CategoryKey = (typeof CATEGORIES)[number]['key'];

// Quick starters for inspiration
const QUICK_GEMS = [
  { text: 'Understood a tricky topic that felt impossible yesterday', cat: 'breakthrough' as CategoryKey, icon: '💡' },
  { text: 'Took a guilt-free 15-minute phone-free walk', cat: 'relief' as CategoryKey, icon: '🌿' },
  { text: 'Completed 25 minutes of steady focused revision', cat: 'study' as CategoryKey, icon: '🎯' },
  { text: 'Reached out to my study pod when I felt stuck', cat: 'connection' as CategoryKey, icon: '🤝' },
  { text: 'Drank water and stretched instead of doom-scrolling', cat: 'habit' as CategoryKey, icon: '💧' },
];

const DUMMY_MOCK_IDS = new Set(['1', '2', '3', '4', '5']);
const INITIAL_SPARKS: SparkItem[] = [];

// ----------------------------------------------------
// Sound Synthesizer (Zero-dependency Web Audio API)
// ----------------------------------------------------
class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;

  private init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  // Melodic chime on pentatonic scale (523Hz, 587Hz, 659Hz, 784Hz, 880Hz, 1046Hz)
  playChime(noteIndex = 0) {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const freq = notes[noteIndex % notes.length];

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.6);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.6);
    } catch {}
  }

  // Water drop / spring dew acoustic chime
  playWaterDrop() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(580, now);
      osc.frequency.exponentialRampToValueAtTime(1480, now + 0.08);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(now + 0.25);
    } catch {}
  }

  // Launch sound: ascending rocket sweep + sparkle
  playLaunch() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.28);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(now + 0.35);

      setTimeout(() => this.playChime(4), 160);
    } catch {}
  }

  // Shake rattle: crystalline glass chime cascade
  playShake() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      [0, 2, 4, 3, 5].forEach((n, i) => {
        setTimeout(() => this.playChime(n), i * 50);
      });
    } catch {}
  }

  // Celebration fanfare on milestone
  playFanfare() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
          gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.8);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start();
          osc.stop(this.ctx.currentTime + 0.8);
        }, idx * 110);
      });
    } catch {}
  }
}

const audio = new SoundEngine();

export function DailySparks({
  onAwardXp,
}: {
  onAwardXp?: (xp: number, label: string) => Promise<void> | void;
}) {
  // Load user sparks, purging old mock data automatically
  const [sparks, setSparks] = useState<SparkItem[]>(() => {
    try {
      const saved = localStorage.getItem('stress_escape_daily_sparks');
      if (!saved) return INITIAL_SPARKS;
      const parsed: SparkItem[] = JSON.parse(saved);
      // Clean out hardcoded sample items from prior testing
      const cleaned = parsed.filter(s => !DUMMY_MOCK_IDS.has(s.id));
      return cleaned;
    } catch {
      return INITIAL_SPARKS;
    }
  });

  const [activeTab, setActiveTab] = useState<'jar' | 'codex'>('jar');
  const [input, setInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [codexFilter, setCodexFilter] = useState<string>('all');

  // Ambiance Atmosphere Mode: Sunlit, Starlight, Rain
  const [weatherMode, setWeatherMode] = useState<'sunlit' | 'starlight' | 'rain'>('sunlit');
  const [isWatering, setIsWatering] = useState(false);
  const [friendshipHearts, setFriendshipHearts] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('stress_escape_sprouty_hearts');
      return saved ? parseInt(saved, 10) : 5;
    } catch {
      return 5;
    }
  });

  // Sprouty Mascot Reactive Companion States
  const [sproutyMood, setSproutyMood] = useState<SproutyMood>('happy');
  const [sproutyDialogue, setSproutyDialogue] = useState<string>(
    'Feed me your micro-wins to keep our botanical greenhouse blooming! 🌱✨'
  );

  // Game Interaction States
  const [isShaking, setIsShaking] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);
  const [activeOrbModal, setActiveOrbModal] = useState<SparkItem | null>(null);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [celebrationBanner, setCelebrationBanner] = useState<string | null>(null);
  const [floatingXp, setFloatingXp] = useState<{ id: number; text: string; x: number; y: number }[]>([]);
  const [mysteryDrawn, setMysteryDrawn] = useState<SparkItem | null>(null);
  const [waterDrops, setWaterDrops] = useState<{ id: number; x: number; y: number; delay: number }[]>([]);

  const jarContainerRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number | null>(null);

  // Sync sound setting
  useEffect(() => {
    audio.enabled = soundEnabled;
  }, [soundEnabled]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('stress_escape_daily_sparks', JSON.stringify(sparks));
      localStorage.setItem('stress_escape_sprouty_hearts', String(friendshipHearts));
    } catch {}
  }, [sparks, friendshipHearts]);

  // Daily Quest Progress Calculation (Sparks collected within 24h)
  const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
  const todaySparksCount = sparks.filter(s => s.timestamp > oneDayAgo).length;
  const dailyQuestTarget = 3;
  const sparkLevel = Math.max(1, Math.floor(sparks.length / 3) + 1);

  // Update Sprouty's resting mood based on progress
  useEffect(() => {
    if (todaySparksCount >= dailyQuestTarget) {
      setSproutyMood('cheering');
      setSproutyDialogue('Our greenhouse is in full radiant bloom today! Thank you for nourishing me! 🌸✨');
    } else if (todaySparksCount > 0) {
      setSproutyMood('happy');
      setSproutyDialogue(`${todaySparksCount} of 3 sparks collected! Let's cultivate today's constellation! 🌱`);
    } else {
      setSproutyMood('zen');
      setSproutyDialogue('Awaiting today\'s micro-win. What small step or relief made you smile? 🍃');
    }
  }, [todaySparksCount]);

  // Initialize orbs for physics simulation
  const [orbs, setOrbs] = useState<PhysicsOrb[]>([]);

  // Re-seed orbs when sparks list changes
  useEffect(() => {
    const jarWidth = 420;
    const jarHeight = 380;

    const newOrbs: PhysicsOrb[] = sparks.slice(0, 16).map((s, idx) => {
      const catMeta = CATEGORIES.find(c => c.key === s.category) || CATEGORIES[0];
      const angle = (idx / Math.max(1, sparks.length)) * Math.PI * 2;
      const radius = 22 + Math.min(10, (s.glows || 1) * 2);

      return {
        id: s.id,
        spark: s,
        x: jarWidth / 2 + Math.cos(angle) * (80 + (idx % 3) * 35),
        y: jarHeight / 2 + Math.sin(angle) * (60 + (idx % 2) * 40),
        vx: (Math.random() - 0.5) * 0.9,
        vy: (Math.random() - 0.5) * 0.9 - 0.2, // slight upward float
        radius,
        hue: catMeta.hue,
        color: catMeta.color,
        pulsePhase: Math.random() * Math.PI * 2,
      };
    });

    setOrbs(newOrbs);
  }, [sparks]);

  // Physics animation loop inside Greenhouse Dome
  useEffect(() => {
    if (activeTab !== 'jar') return;

    let lastTime = performance.now();

    const updatePhysics = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      const container = jarContainerRef.current;
      const width = container ? container.clientWidth : 460;
      const height = container ? container.clientHeight : 430;
      const padding = 34;

      setOrbs(prevOrbs =>
        prevOrbs.map(orb => {
          let { x, y, vx, vy, radius } = orb;

          // Gentle ambient float / brownian motion
          vx += (Math.random() - 0.5) * 0.15;
          vy += (Math.random() - 0.5) * 0.15;

          // Buoyancy lift
          vy -= 0.05;

          // Apply velocity
          x += vx * (dt * 60);
          y += vy * (dt * 60);

          // Dampening
          vx *= 0.985;
          vy *= 0.985;

          // Greenhouse Dome Boundaries (Arched Dome)
          if (x < padding + radius) {
            x = padding + radius;
            vx = Math.abs(vx) * 0.85;
          } else if (x > width - padding - radius) {
            x = width - padding - radius;
            vx = -Math.abs(vx) * 0.85;
          }

          // Top arched dome boundary (room for finial and tooltip)
          if (y < padding + 65 + radius) {
            y = padding + 65 + radius;
            vy = Math.abs(vy) * 0.85;
          } else if (y > height - padding - 22 - radius) {
            // Bottom mossy floor boundary
            y = height - padding - 22 - radius;
            vy = -Math.abs(vy) * 0.85;
          }

          return {
            ...orb,
            x,
            y,
            vx,
            vy,
            pulsePhase: orb.pulsePhase + 0.04,
          };
        })
      );

      animFrameRef.current = requestAnimationFrame(updatePhysics);
    };

    animFrameRef.current = requestAnimationFrame(updatePhysics);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [activeTab]);

  // Award XP with visual floating badge
  const triggerXpAward = (amount: number, label: string) => {
    const id = Date.now() + Math.random();
    setFloatingXp(prev => [...prev, { id, text: `+${amount} XP`, x: 50, y: 35 }]);
    setTimeout(() => {
      setFloatingXp(prev => prev.filter(f => f.id !== id));
    }, 2000);

    if (onAwardXp) {
      void onAwardXp(amount, label);
    }
  };

  // Minigame Action: Launch a Spark to Feed Sprouty's Terrarium
  const handleLaunchSpark = (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLaunching) return;

    setIsLaunching(true);
    setSproutyMood('focused');
    setSproutyDialogue('Reaching out to catch your glowing victory spark! 🚀✨');
    audio.playLaunch();

    const currentText = input.trim();
    const currentCat = selectedCategory || 'study';

    setTimeout(() => {
      const newSpark: SparkItem = {
        id: String(Date.now()),
        text: currentText,
        category: currentCat,
        date: 'Just now',
        timestamp: Date.now(),
        glows: 1,
      };

      setSparks(prev => [newSpark, ...prev]);
      setInput('');
      setIsLaunching(false);
      setSproutyMood('cheering');
      setSproutyDialogue('Munch! That win was delicious! Added to our living greenhouse! 🌸✨');
      setFriendshipHearts(prev => prev + 1);

      triggerXpAward(15, currentText.slice(0, 28));

      // Check if daily quest completed with this launch
      const newTodayCount = todaySparksCount + 1;
      if (newTodayCount === dailyQuestTarget) {
        audio.playFanfare();
        setCelebrationBanner('🌟 Daily Constellation Complete! Sprouty is in Full Radiant Bloom! +25 Bonus XP!');
        triggerXpAward(25, 'Daily Constellation Completed');
        setTimeout(() => setCelebrationBanner(null), 4800);
      }
    }, 500);
  };

  // Minigame Action: Water the Garden
  const handleWaterGarden = () => {
    if (isWatering) return;
    setIsWatering(true);
    audio.playWaterDrop();
    setSproutyMood('cheering');
    setSproutyDialogue('Ahhh, refreshing spring rain! My leaves are shimmering with energy! 🍃💧');
    setFriendshipHearts(prev => prev + 1);

    // Spawn water droplets animation
    const drops = Array.from({ length: 8 }).map((_, i) => ({
      id: Date.now() + i,
      x: 20 + Math.random() * 60,
      y: 10 + Math.random() * 40,
      delay: Math.random() * 0.4,
    }));
    setWaterDrops(drops);

    // Give orbs an upward buoyant float pulse
    setOrbs(prev =>
      prev.map(orb => ({
        ...orb,
        vy: orb.vy - 1.8,
      }))
    );

    setTimeout(() => {
      setIsWatering(false);
      setWaterDrops([]);
      setSproutyMood('happy');
    }, 1800);
  };

  // Minigame Action: Shake the Dome
  const handleShakeJar = () => {
    if (isShaking) return;
    setIsShaking(true);
    setSproutyMood('cheering');
    setSproutyDialogue('Wheee! Look at all the magical sparks bouncing! 🫨🌿');
    audio.playShake();

    // Scatter all orbs with randomized velocity burst
    setOrbs(prev =>
      prev.map(orb => ({
        ...orb,
        vx: (Math.random() - 0.5) * 9,
        vy: (Math.random() - 0.5) * 9 - 3,
      }))
    );

    setTimeout(() => {
      setIsShaking(false);
      setSproutyMood('happy');
    }, 850);
  };

  // Minigame Action: Mystery Fortune Capsule Draw
  const handleDrawMystery = () => {
    if (!sparks.length) return;
    audio.playShake();
    setIsShaking(true);
    setSproutyMood('focused');
    setSproutyDialogue('Reaching into our memory garden to summon a past triumph... 🔮');

    setTimeout(() => {
      setIsShaking(false);
      audio.playChime(3);
      const randomIdx = Math.floor(Math.random() * sparks.length);
      setMysteryDrawn(sparks[randomIdx]);
      setSproutyMood('cheering');
      setSproutyDialogue('Remember this? You overcame this obstacle before, and you can conquer today too! 💚');
      triggerXpAward(5, 'Grounding Anchor Recalled');
    }, 550);
  };

  // Interactive Orb Click in Terrarium
  const handleOrbClick = (orb: PhysicsOrb, index: number) => {
    audio.playChime(index);
    setSproutyMood('happy');
    setSproutyDialogue(`Inspecting anchor: "${orb.spark.text.slice(0, 36)}..." ✨`);
    setActiveOrbModal(orb.spark);
  };

  // Pet Sprouty Companion
  const handlePetSprouty = () => {
    audio.playChime(3);
    setSproutyMood('cheering');
    setSproutyDialogue('Hehe, thank you! That tickles! Let\'s keep studying and resting with joy! 🌱💖');
    setFriendshipHearts(prev => prev + 1);
    setTimeout(() => setSproutyMood('happy'), 2600);
  };

  // Click on empty space inside dome creates a soft water ripple
  const handleDomeClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    audio.playWaterDrop();
    const rect = jarContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Push away nearby orbs gently
    setOrbs(prev =>
      prev.map(orb => {
        const dx = orb.x - clickX;
        const dy = orb.y - clickY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120 && dist > 1) {
          const force = (120 - dist) / 120;
          return {
            ...orb,
            vx: orb.vx + (dx / dist) * force * 3.5,
            vy: orb.vy + (dy / dist) * force * 3.5,
          };
        }
        return orb;
      })
    );
  };

  // Glow / Amplify Spark Powerup
  const handleAmplifySpark = (id: string) => {
    audio.playChime(4);
    setSparks(prev =>
      prev.map(s => (s.id === id ? { ...s, glows: (s.glows || 1) + 1 } : s))
    );
    setSproutyDialogue('Glow amplified! That anchor shines brighter across our greenhouse! ⚡');
    triggerXpAward(5, 'Spark Amplified');
  };

  // Delete Spark
  const handleDeleteSpark = (id: string) => {
    setSparks(prev => prev.filter(s => s.id !== id));
    if (activeOrbModal?.id === id) setActiveOrbModal(null);
  };

  // Clear all user sparks
  const handleClearAll = () => {
    if (window.confirm('Clear all sparks and start fresh?')) {
      setSparks([]);
      localStorage.removeItem('stress_escape_daily_sparks');
      setSproutyDialogue('Terrarium cleared! Ready to cultivate fresh daily micro-wins! 🌱');
    }
  };

  // Filtered Sparks for Codex Archive
  const filteredSparks = useMemo(() => {
    return sparks.filter(s => {
      const matchesCat = codexFilter === 'all' || s.category === codexFilter;
      const matchesSearch = !searchQuery.trim() || s.text.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [sparks, codexFilter, searchQuery]);

  // Weather atmosphere background styles
  const weatherBg = {
    sunlit: 'from-emerald-950/90 via-slate-950/95 to-teal-950/95',
    starlight: 'from-indigo-950/95 via-slate-950/95 to-purple-950/95',
    rain: 'from-cyan-950/95 via-slate-950/95 to-slate-900/95',
  }[weatherMode];

  return (
    <div className="space-y-6 pb-12">
      {/* Celebration Banner */}
      {celebrationBanner && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-400 p-4 text-center font-extrabold text-slate-950 shadow-xl shadow-emerald-500/25 animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-center gap-2 text-sm sm:text-base">
            <Sparkles className="animate-spin text-slate-950" size={20} style={{ animationDuration: '3s' }} />
            <span>{celebrationBanner}</span>
            <button
              onClick={() => setCelebrationBanner(null)}
              className="ml-3 rounded-full bg-slate-950/20 p-1 hover:bg-slate-950/30 cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Top Game HUD Header - Sprouty Themed Sanctuary */}
      <div className="frosted-card rounded-3xl p-5 md:p-6 shadow-md border border-emerald-500/20">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-tr from-emerald-400 via-teal-500 to-emerald-600 text-3xl shadow-lg shadow-emerald-500/30">
              🌱
              <span className="absolute -top-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-amber-400 font-mono-app text-[10px] font-bold text-slate-950 shadow-xs">
                {sparkLevel}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                  Sprouty's Spark Terrarium
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-300">
                  <Sprout size={12} className="text-emerald-600 dark:text-emerald-400 animate-pulse" /> Companion Sanctuary
                </span>
              </div>
              <p className="mt-0.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                Nourish Sprouty with daily micro-wins. Each victory illuminates your living greenhouse and armors your mind.
              </p>
            </div>
          </div>

          {/* Quick HUD Metrics & Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Daily Constellation Quest Progress */}
            <div className="flex items-center gap-2 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 px-3.5 py-2 shadow-2xs">
              <span className="font-mono-app text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Flourish Quest:
              </span>
              <div className="flex items-center gap-1">
                {[0, 1, 2].map(slotIdx => {
                  const isFilled = slotIdx < todaySparksCount;
                  return (
                    <span
                      key={slotIdx}
                      className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold transition-all ${
                        isFilled
                          ? 'bg-gradient-to-tr from-emerald-400 to-teal-400 text-slate-950 shadow-xs shadow-emerald-400/50 scale-105'
                          : 'bg-slate-200/90 text-slate-400 dark:bg-slate-800'
                      }`}
                      title={isFilled ? 'Sprouty nourished today!' : 'Awaiting today spark'}
                    >
                      {isFilled ? '🌸' : '🌱'}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Total Sparks Counter */}
            <div className="flex items-center gap-1.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 shadow-2xs">
              <Sparkles size={14} className="text-emerald-500" />
              <span>{sparks.length} Sparks</span>
            </div>

            {/* Info / Guide Button */}
            <button
              onClick={() => {
                audio.playChime(2);
                setShowInfoModal(true);
              }}
              className="grid h-10 w-10 place-items-center rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 text-slate-600 hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400 transition shadow-2xs cursor-pointer"
              title="What is this & how it works"
              aria-label="How this game works"
            >
              <Info size={16} />
            </button>

            {/* Sound Toggle */}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="grid h-10 w-10 place-items-center rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition shadow-2xs cursor-pointer"
              title={soundEnabled ? 'Mute Game Sounds' : 'Enable Game Sounds'}
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} className="text-slate-400" />}
            </button>

            {/* Game / Codex View Switcher */}
            <div className="flex rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 p-1 shadow-2xs">
              <button
                onClick={() => setActiveTab('jar')}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  activeTab === 'jar'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>🌱 Terrarium</span>
              </button>
              <button
                onClick={() => setActiveTab('codex')}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  activeTab === 'codex'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>📜 Codex ({sparks.length})</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* MODE 1: SPROUTY'S LIVING BOTANICAL GREENHOUSE TERRARIUM  */}
      {/* ======================================================== */}
      {activeTab === 'jar' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT: Sprouty's Living Botanical Bell Jar (The Mascot Dome) */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="frosted-card relative flex flex-1 flex-col overflow-hidden rounded-3xl p-5 shadow-xl border border-emerald-500/25">
              {/* Header Bar: Actions & Atmosphere Switcher */}
              <div className="z-10 flex flex-wrap items-center justify-between gap-2 pb-1">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="font-mono-app text-xs font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    Sprouty's Bell Greenhouse
                  </span>

                  {/* Bond heart tag */}
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 border border-rose-500/25 px-2 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-400">
                    <Heart size={10} fill="currentColor" /> {friendshipHearts} Bond
                  </span>
                </div>

                {/* Weather & Play Actions */}
                <div className="flex items-center gap-1.5">
                  {/* Atmosphere Mood Selector */}
                  <div className="flex items-center rounded-xl bg-slate-200/60 dark:bg-slate-800/60 p-0.5 border border-slate-300/50 dark:border-slate-700/50">
                    <button
                      onClick={() => setWeatherMode('sunlit')}
                      className={`p-1.5 rounded-lg transition cursor-pointer ${
                        weatherMode === 'sunlit' ? 'bg-amber-400 text-slate-950 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                      }`}
                      title="Sunlit Morning God-Rays"
                    >
                      <Sun size={12} />
                    </button>
                    <button
                      onClick={() => setWeatherMode('starlight')}
                      className={`p-1.5 rounded-lg transition cursor-pointer ${
                        weatherMode === 'starlight' ? 'bg-indigo-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
                      }`}
                      title="Bioluminescent Twilight Starlight"
                    >
                      <Moon size={12} />
                    </button>
                    <button
                      onClick={() => setWeatherMode('rain')}
                      className={`p-1.5 rounded-lg transition cursor-pointer ${
                        weatherMode === 'rain' ? 'bg-cyan-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
                      }`}
                      title="Zen Spring Rain Drops"
                    >
                      <CloudRain size={12} />
                    </button>
                  </div>

                  {/* Water Garden Button */}
                  <button
                    onClick={handleWaterGarden}
                    disabled={isWatering}
                    className="inline-flex items-center gap-1 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1.5 text-xs font-bold text-cyan-700 dark:text-cyan-300 transition hover:bg-cyan-500/25 active:scale-95 disabled:opacity-50 cursor-pointer shadow-xs"
                    title="Sprinkle spring water to refresh Sprouty and make sparks glow!"
                  >
                    <Droplets size={12} />
                    <span>Water</span>
                  </button>

                  {/* Shake Jar Physics Button */}
                  <button
                    onClick={handleShakeJar}
                    disabled={isShaking || !sparks.length}
                    className="inline-flex items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300 transition hover:bg-amber-500/25 active:scale-95 disabled:opacity-50 cursor-pointer shadow-xs"
                    title="Shake the dome to bounce floating sparks!"
                  >
                    <span>🫨</span>
                    <span>Shake</span>
                  </button>

                  {/* Mystery Lucky Draw Button */}
                  <button
                    onClick={handleDrawMystery}
                    disabled={!sparks.length}
                    className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 px-3 py-1.5 text-xs font-bold text-white transition hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer shadow-xs"
                    title="Draw a lucky past victory from Sprouty's memory vault"
                  >
                    <Wand2 size={12} />
                    <span>Mystery</span>
                  </button>
                </div>
              </div>

              {/* SPROUTY PERCHED ON TOP OF THE DOME */}
              <div className="relative mt-2 z-20 flex flex-col items-center">
                <div className="flex flex-col items-center">
                  <Sprouty
                    mood={sproutyMood}
                    size="sm"
                    interactive
                    onPet={handlePetSprouty}
                  />

                  {/* Sprouty Speech Balloon */}
                  <div className="mt-1 max-w-sm rounded-full border border-emerald-500/30 bg-emerald-500/15 px-4 py-1 text-center font-medium text-xs text-emerald-800 dark:text-emerald-200 backdrop-blur-md shadow-xs animate-in fade-in duration-300">
                    {sproutyDialogue}
                  </div>
                </div>
              </div>

              {/* SPROUTY'S BOTANICAL BELL GREENHOUSE DOME */}
              <div
                ref={jarContainerRef}
                onClick={handleDomeClick}
                className={`relative mt-2 flex-1 min-h-[430px] w-full rounded-t-[140px] rounded-b-[40px] border-3 border-emerald-400/45 dark:border-emerald-500/35 bg-gradient-to-b ${weatherBg} overflow-hidden shadow-2xl select-none transition-transform duration-200 cursor-crosshair ${
                  isShaking ? 'animate-shake' : ''
                }`}
              >
                {/* SVG Victorian Greenhouse Arched Ribs & Dewdrops Overlay */}
                <svg className="pointer-events-none absolute inset-0 w-full h-full z-15 opacity-40">
                  {/* Central Arch Rib */}
                  <path d="M 50% 0 C 50% 120 50% 360 50% 430" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
                  {/* Left Curved Rib */}
                  <path d="M 50% 0 C 20% 60 10% 200 10% 430" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" fill="none" />
                  {/* Right Curved Rib */}
                  <path d="M 50% 0 C 80% 60 90% 200 90% 430" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" fill="none" />
                  {/* Glistening Dewdrops */}
                  <circle cx="28%" cy="18%" r="2.5" fill="rgba(255,255,255,0.6)" filter="blur(0.5px)" />
                  <circle cx="72%" cy="24%" r="3" fill="rgba(255,255,255,0.5)" filter="blur(0.5px)" />
                  <circle cx="38%" cy="45%" r="2" fill="rgba(255,255,255,0.4)" filter="blur(0.5px)" />
                  <circle cx="82%" cy="60%" r="2.5" fill="rgba(255,255,255,0.5)" filter="blur(0.5px)" />
                </svg>

                {/* Botanical Finial Crown at Top of Dome */}
                <div className="pointer-events-none absolute top-0 inset-x-0 h-10 flex items-center justify-center z-20">
                  <div className="w-24 h-2.5 rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 opacity-80 blur-[0.5px]" />
                </div>

                {/* Arched glass dome reflection highlights */}
                <div className="pointer-events-none absolute top-4 inset-x-12 h-8 rounded-t-full border-t-2 border-white/30 blur-[1px] z-20" />
                <div className="pointer-events-none absolute left-4 inset-y-16 w-3 rounded-full bg-gradient-to-b from-white/30 via-white/5 to-transparent blur-[1px] z-20" />

                {/* Weather-based God-rays / Light Beam */}
                {weatherMode === 'sunlit' && (
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(251,191,36,0.18),transparent_65%)]" />
                )}
                {weatherMode === 'starlight' && (
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(168,85,247,0.18),transparent_70%)]" />
                )}
                {weatherMode === 'rain' && (
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(56,189,248,0.15),transparent_70%)]" />
                )}

                {/* Watering droplets animation */}
                {waterDrops.map(d => (
                  <div
                    key={d.id}
                    className="pointer-events-none absolute z-25 text-cyan-300 animate-in fade-in slide-in-from-top-4 duration-700"
                    style={{
                      left: `${d.x}%`,
                      top: `${d.y}%`,
                      animationDelay: `${d.delay}s`,
                    }}
                  >
                    💧
                  </div>
                ))}

                {/* LIVING BOTANICAL MOSSY FLOOR (Transforms with daily wins!) */}
                <div className="pointer-events-none absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-emerald-900/90 via-teal-900/50 to-transparent z-10 flex flex-col justify-end pb-2">
                  <div className="flex items-center justify-center gap-3 text-sm">
                    {/* Stage 0: Sprouts */}
                    <span className="text-emerald-400 animate-bounce" style={{ animationDuration: '3s' }}>🌱</span>
                    <span className="text-teal-400">🌿</span>
                    
                    {/* Stage 1: Blooms at >= 1 spark */}
                    {todaySparksCount >= 1 ? (
                      <span className="text-pink-400 scale-110 transition-transform">🌸</span>
                    ) : (
                      <span className="text-emerald-600/40">🌱</span>
                    )}

                    {/* Stage 2: Clover & Wildflowers at >= 2 sparks */}
                    {todaySparksCount >= 2 ? (
                      <span className="text-emerald-300 scale-125 animate-pulse">🍀</span>
                    ) : (
                      <span className="text-emerald-600/40">🌿</span>
                    )}

                    {/* Stage 3: Full Radiant Golden Lotus at >= 3 sparks! */}
                    {todaySparksCount >= 3 ? (
                      <span className="text-amber-300 scale-150 animate-bounce drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]" style={{ animationDuration: '2s' }}>
                        🌺
                      </span>
                    ) : (
                      <span className="text-emerald-600/40">🌱</span>
                    )}

                    <span className="text-teal-400">🌿</span>
                    <span className="text-emerald-400 animate-bounce" style={{ animationDuration: '2.5s' }}>🌱</span>
                  </div>

                  <p className="mt-1 text-center font-mono-app text-[9px] font-bold text-emerald-400/80">
                    {todaySparksCount >= 3
                      ? '✨ Radiant Bloom Achieved! All 3 Daily Sparks Nourished!'
                      : `${todaySparksCount} / 3 Blooms Awakened Today`}
                  </p>
                </div>

                {/* Floating XP Rewards on Dome */}
                {floatingXp.map(fxp => (
                  <div
                    key={fxp.id}
                    className="pointer-events-none absolute z-30 flex items-center gap-1 rounded-full bg-gradient-to-r from-emerald-400 to-teal-400 px-3.5 py-1 font-mono-app text-xs font-extrabold text-slate-950 shadow-lg animate-bounce"
                    style={{ top: `${fxp.y}%`, left: `${fxp.x}%`, transform: 'translate(-50%, -50%)' }}
                  >
                    <Zap size={12} fill="currentColor" />
                    <span>{fxp.text}</span>
                  </div>
                ))}

                {/* Clean Engaging Empty State */}
                {orbs.length === 0 && (
                  <div className="absolute inset-0 grid place-items-center p-6 text-center text-slate-300 z-10">
                    <div className="max-w-sm rounded-3xl border border-emerald-500/20 bg-slate-900/80 p-6 backdrop-blur-md shadow-2xl">
                      <div className="relative mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-tr from-emerald-500/25 to-teal-500/20 text-3xl shadow-inner border border-emerald-400/30">
                        <span className="animate-pulse">🌱</span>
                        <span className="absolute -inset-1 rounded-3xl bg-emerald-400/20 blur-md animate-ping opacity-60" style={{ animationDuration: '3s' }} />
                      </div>
                      <p className="mt-4 font-display text-lg font-bold text-white">
                        Greenhouse Awaiting Sparks
                      </p>
                      <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                        Sprouty's terrarium is ready for your personal wins! Choose an element on the right and launch your first victory to illuminate the greenhouse!
                      </p>
                      <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 px-3 py-1 font-mono-app text-[10px] font-bold text-emerald-300">
                        <span>👉 Tap any Quick Starter or type below</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Interactive Physics Floating Orbs */}
                {orbs.map((orb, index) => {
                  const catMeta = CATEGORIES.find(c => c.key === orb.spark.category) || CATEGORIES[0];
                  const Icon = catMeta.icon;
                  const glowSize = Math.sin(orb.pulsePhase) * 6 + 12;

                  return (
                    <button
                      key={orb.id}
                      onClick={() => handleOrbClick(orb, index)}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 rounded-full cursor-pointer transition-transform hover:scale-125 active:scale-95 focus:outline-hidden z-10"
                      style={{
                        left: `${orb.x}px`,
                        top: `${orb.y}px`,
                        width: `${orb.radius * 2}px`,
                        height: `${orb.radius * 2}px`,
                      }}
                      title={`"${orb.spark.text}" — Click to inspect anchor!`}
                    >
                      {/* Aura Halo Glow */}
                      <span
                        className="pointer-events-none absolute inset-0 rounded-full transition-all duration-300 group-hover:scale-150"
                        style={{
                          backgroundColor: catMeta.color,
                          filter: `blur(${glowSize}px)`,
                          opacity: 0.65,
                        }}
                      />

                      {/* Glass Orb Sphere */}
                      <div
                        className="relative h-full w-full rounded-full border-2 border-white/80 shadow-lg flex items-center justify-center overflow-hidden"
                        style={{
                          background: `radial-gradient(circle at 35% 30%, #ffffff 0%, ${catMeta.color} 55%, #0f172a 100%)`,
                        }}
                      >
                        {/* Sphere highlight */}
                        <span className="absolute top-1.5 left-2 h-2.5 w-3.5 rounded-full bg-white/70 blur-[0.5px]" />
                        <Icon size={Math.max(12, orb.radius * 0.75)} className="text-white drop-shadow-md" />
                      </div>

                      {/* Smart Tooltip peek on hover - never clipped */}
                      <div
                        className={`pointer-events-none absolute hidden w-52 rounded-2xl bg-slate-950/95 p-3 text-center text-xs font-semibold text-white shadow-2xl backdrop-blur-md group-hover:block z-30 border border-emerald-400/30 transition-all ${
                          orb.y < 140 ? 'top-full mt-3' : 'bottom-full mb-3'
                        } ${
                          orb.x < 120
                            ? 'left-0 translate-x-0'
                            : orb.x > 300
                            ? 'right-0 translate-x-0'
                            : 'left-1/2 -translate-x-1/2'
                        }`}
                      >
                        <p className="leading-snug break-words">"{orb.spark.text}"</p>
                        <div className="mt-1.5 flex items-center justify-center gap-1.5 text-[10px] font-mono-app text-amber-300 font-bold border-t border-white/10 pt-1.5">
                          <span>✨ {orb.spark.glows || 1} Glows</span>
                          <span>•</span>
                          <span>Tap to open</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Sub-caption hint */}
              <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span>🌱 Tip:</span> Click empty space inside the dome to create water ripple waves, or tap Sprouty to pet him!
                </span>
                <span className="font-mono-app text-[10px] text-emerald-700 dark:text-emerald-400 font-bold">
                  {orbs.length} Active Sparks
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: Sprouty's Spark Forge Launcher */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="frosted-card relative flex flex-1 flex-col justify-between rounded-3xl p-5 md:p-6 shadow-xl border border-emerald-500/25">
              <div>
                {/* Launcher Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white font-bold shadow-md shadow-emerald-500/20">
                      ⚡
                    </span>
                    <div>
                      <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        Feed Sprouty's Garden
                      </h2>
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                        Launch your victory to nourish Sprouty
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-app text-[10px] font-bold uppercase rounded-full bg-emerald-500/10 px-2.5 py-1 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                    +15 XP Earned
                  </span>
                </div>

                {/* Step 1: Choose Elemental Aura - Unselected by default, Black & Gold on tap */}
                <div className="mt-5">
                  <p className="font-mono-app text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    1. Select Spark Element
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {CATEGORIES.map(cat => {
                      const Icon = cat.icon;
                      const isSelected = selectedCategory === cat.key;
                      return (
                        <button
                          key={cat.key}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(cat.key);
                            audio.playChime(1);
                            setSproutyDialogue(`Selected ${cat.badge}! What victory are we celebrating? 🌱`);
                          }}
                          className={`inline-flex items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                            isSelected
                              ? 'bg-slate-950 text-amber-300 dark:bg-black dark:text-amber-300 border-2 border-amber-400 shadow-md ring-2 ring-amber-400/30 scale-105'
                              : 'border border-slate-200/90 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 hover:border-emerald-500/40 hover:bg-white dark:hover:bg-slate-800'
                          }`}
                        >
                          <span
                            className={`grid h-6 w-6 shrink-0 place-items-center rounded-xl ${
                              isSelected ? 'bg-amber-400/20 text-amber-300' : ''
                            }`}
                            style={!isSelected ? { backgroundColor: `${cat.color}25`, color: cat.color } : undefined}
                          >
                            <Icon size={13} />
                          </span>
                          <span className="font-semibold">{cat.badge}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 2: Instant Quick Gem Presets */}
                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <p className="font-mono-app text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      2. Quick Tap Starters (Instant Auto-Fill)
                    </p>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Tap any starter below to instantly auto-fill your victory anchor — no typing needed:
                  </p>
                  <div className="mt-2 flex flex-col gap-1.5">
                    {QUICK_GEMS.map((gem, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setInput(gem.text);
                          setSelectedCategory(gem.cat);
                          audio.playChime(2);
                          setSproutyDialogue(`Great choice! Launch it into the dome to feed me! 🌱✨`);
                        }}
                        className="w-full text-left rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-emerald-500/10 hover:border-emerald-500/30 hover:text-emerald-800 dark:hover:text-emerald-200 transition cursor-pointer flex items-center gap-2.5"
                      >
                        <span className="text-sm shrink-0">{gem.icon}</span>
                        <span className="leading-snug">{gem.text}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 3: Custom Spark Text & Cannon Fire */}
                <form onSubmit={handleLaunchSpark} className="mt-4">
                  <p className="font-mono-app text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    3. Your Victory Anchor
                  </p>
                  <div className="relative mt-1.5">
                    <textarea
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      placeholder="e.g. Understood binary search trees without giving up, or took deep breaths during study block..."
                      rows={3}
                      className="w-full resize-none rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 p-3.5 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-emerald-500 focus:outline-hidden shadow-2xs"
                      required
                    />
                    {input && (
                      <button
                        type="button"
                        onClick={() => setInput('')}
                        className="absolute right-3 top-3 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  {/* Launch Slingshot Action Button */}
                  <button
                    type="submit"
                    disabled={!input.trim() || isLaunching}
                    className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 py-3.5 text-xs font-extrabold text-white shadow-lg shadow-emerald-600/25 transition hover:scale-[1.02] active:scale-98 disabled:opacity-40 cursor-pointer"
                  >
                    <Send size={15} className={isLaunching ? 'animate-bounce' : ''} />
                    <span>{isLaunching ? 'Nourishing Sprouty...' : 'Launch Spark to Feed Sprouty (+15 XP)'}</span>
                  </button>
                </form>
              </div>

              {/* Psychological Grounding Note */}
              <div className="mt-4 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/5 p-3 text-[11px] leading-relaxed text-slate-700 dark:text-slate-300 border border-emerald-500/20">
                <span className="font-bold text-emerald-800 dark:text-emerald-300">Sprouty's Wisdom:</span> Every win you log gives you tangible proof of resilience, transforming abstract self-doubt into permanent cognitive strength.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODE 2: CLEAN SPARK CODEX / MEMORY ARCHIVE               */}
      {/* ======================================================== */}
      {activeTab === 'codex' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {/* Filters & Search Toolbar */}
          <div className="frosted-card rounded-3xl p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between shadow-md border border-emerald-500/20">
            {/* Category Filter Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setCodexFilter('all')}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  codexFilter === 'all'
                    ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950 shadow-xs'
                    : 'border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300'
                }`}
              >
                All ({sparks.length})
              </button>

              {CATEGORIES.map(cat => {
                const Icon = cat.icon;
                const count = sparks.filter(s => s.category === cat.key).length;
                const isSelected = codexFilter === cat.key;
                return (
                  <button
                    key={cat.key}
                    onClick={() => setCodexFilter(cat.key)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Icon size={12} />
                    <span>{cat.badge}</span>
                    <span className="text-[10px] font-mono-app opacity-80">({count})</span>
                  </button>
                );
              })}
            </div>

            {/* Search Input & Clear All */}
            <div className="flex items-center gap-2">
              <div className="relative min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                <input
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search past victories..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 py-1.5 pl-8 pr-3 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 shadow-2xs"
                />
              </div>

              {sparks.length > 0 && (
                <button
                  onClick={handleClearAll}
                  className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition cursor-pointer"
                  title="Clear all stored sparks"
                >
                  Clear All
                </button>
              )}
            </div>
          </div>

          {/* Clean Codex Grid */}
          {filteredSparks.length === 0 ? (
            <div className="frosted-card rounded-3xl p-12 text-center shadow-md">
              <Sparkles className="mx-auto mb-2 text-slate-400" size={32} />
              <p className="font-display text-lg font-bold text-slate-800 dark:text-slate-200">
                {sparks.length === 0 ? 'No sparks in your collection yet' : 'No sparks matching this filter'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {sparks.length === 0
                  ? 'Switch back to the Terrarium to forge your first victory anchor!'
                  : 'Try selecting "All" or a different category above.'}
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredSparks.map((spark, idx) => {
                const catMeta = CATEGORIES.find(c => c.key === spark.category) || CATEGORIES[0];
                const Icon = catMeta.icon;

                return (
                  <div
                    key={spark.id}
                    className="frosted-card group relative flex flex-col justify-between rounded-3xl p-5 shadow-sm transition hover:shadow-md hover:-translate-y-0.5"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono-app text-[10px] font-bold ${catMeta.bgClass}`}>
                          <Icon size={11} />
                          {catMeta.badge}
                        </span>
                        <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                          {spark.date}
                        </span>
                      </div>
                      <p className="mt-3 text-xs sm:text-sm font-semibold leading-relaxed text-slate-900 dark:text-white">
                        "{spark.text}"
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 dark:border-slate-800 pt-3">
                      <button
                        onClick={() => handleAmplifySpark(spark.id)}
                        className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 hover:bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300 transition active:scale-90 cursor-pointer"
                        title="Amplify this spark"
                      >
                        <span>✨</span>
                        <span>{spark.glows || 1} Glows</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            audio.playChime(idx);
                            setActiveOrbModal(spark);
                          }}
                          className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer flex items-center gap-0.5"
                        >
                          <Eye size={12} /> View
                        </button>
                        <button
                          onClick={() => handleDeleteSpark(spark.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                          title="Delete spark"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* POPUP MODAL: WHAT THIS DOES & GAME GUIDE (INFO MODAL)   */}
      {/* ======================================================== */}
      {showInfoModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="frosted-card relative w-full max-w-lg rounded-3xl p-6 md:p-8 shadow-2xl border-2 border-emerald-500/30 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowInfoModal(false)}
              className="absolute top-5 right-5 grid h-8 w-8 place-items-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-rose-500/10 hover:text-rose-600 transition cursor-pointer"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-2xl text-white shadow-md shadow-emerald-500/25">
                🌱
              </div>
              <div>
                <h3 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                  Sprouty's Spark Terrarium
                </h3>
                <p className="font-mono-app text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Companion Sanctuary & Neuroscience
                </p>
              </div>
            </div>

            {/* Science / Purpose Card */}
            <div className="mt-5 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs leading-relaxed text-slate-700 dark:text-slate-200 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-emerald-800 dark:text-emerald-300">
                <Brain size={15} />
                <span>The Neuroscience of Micro-Wins</span>
              </div>
              <p>
                When exam pressure spikes, cortisol triggers <strong>cognitive tunnel vision</strong> — convincing you that you have made no progress.
              </p>
              <p>
                <strong>Sprouty's Spark Terrarium</strong> acts as your interactive resilience vault. Logging small wins feeds your companion, rewires neural reward circuits, and forms tangible cognitive armor.
              </p>
            </div>

            {/* How To Play */}
            <div className="mt-5 space-y-3">
              <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                How to Play & Nourish Sprouty:
              </h4>

              <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 p-3">
                  <span className="text-base">⚡</span>
                  <div>
                    <strong className="text-slate-900 dark:text-white">1. Feed Sprouty (+15 XP):</strong> Choose an element (Study Ember, Calm Ripple, Flash Bolt, Peer Star, Habit Blossom), enter or tap your win, and fire it into the greenhouse dome.
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 p-3">
                  <span className="text-base">🌱</span>
                  <div>
                    <strong className="text-slate-900 dark:text-white">2. Pet Sprouty & Water Garden:</strong> Tap Sprouty anytime to cheer him up, or click <em>Water</em> to sprinkle fresh spring droplets across the greenhouse!
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 p-3">
                  <span className="text-base">🫨</span>
                  <div>
                    <strong className="text-slate-900 dark:text-white">3. Shake Dome & Mystery Draw (+5 XP):</strong> Rattle the dome with kinetic physics, or ask Sprouty for a lucky mystery anchor when feeling overwhelmed.
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 p-3">
                  <span className="text-base">⭐</span>
                  <div>
                    <strong className="text-slate-900 dark:text-white">4. Daily 3-Star Constellation (+25 XP):</strong> Collect 3 sparks within a 24-hour cycle to make Sprouty cheer with flowers and claim bonus rewards!
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowInfoModal(false)}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-xs font-extrabold text-white shadow-md shadow-emerald-600/25 hover:from-emerald-500 hover:to-teal-500 transition active:scale-95 cursor-pointer"
            >
              <span>Got it — Let's Play!</span>
              <Check size={14} />
            </button>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* POPUP MODAL: INTERACTIVE ORB MEMORY EXPANDER             */}
      {/* ======================================================== */}
      {activeOrbModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="frosted-card relative w-full max-w-md rounded-3xl p-6 md:p-8 text-center shadow-2xl border-2 border-emerald-400/40">
            <button
              onClick={() => setActiveOrbModal(null)}
              className="absolute top-5 right-5 grid h-8 w-8 place-items-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-rose-500/10 hover:text-rose-600 transition cursor-pointer"
            >
              <X size={16} />
            </button>

            <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-tr from-emerald-400 to-teal-500 text-3xl shadow-lg shadow-emerald-400/30 animate-pulse">
              🌟
            </div>

            <p className="mt-3 font-mono-app text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Living Garden Anchor
            </p>
            <h3 className="mt-1 font-display text-xl font-extrabold text-slate-900 dark:text-white">
              Unlocked Micro-Win
            </h3>

            <div className="mt-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-bold leading-relaxed text-slate-900 dark:text-white shadow-2xs">
              "{activeOrbModal.text}"
            </div>

            <div className="mt-4 flex items-center justify-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <ShieldCheck size={14} /> Cognitive Armor
              </span>
              <span>•</span>
              <span className="text-amber-500 dark:text-amber-400">
                ✨ {activeOrbModal.glows || 1} Glow Power
              </span>
            </div>

            <div className="mt-6 flex gap-2.5">
              <button
                onClick={() => handleAmplifySpark(activeOrbModal.id)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 py-2.5 text-xs font-bold text-amber-700 dark:text-amber-300 transition hover:bg-amber-500/25 active:scale-95 cursor-pointer"
              >
                <span>⚡ Amplify Glow (+5 XP)</span>
              </button>
              <button
                onClick={() => setActiveOrbModal(null)}
                className="flex-1 inline-flex items-center justify-center rounded-xl bg-slate-950 dark:bg-white py-2.5 text-xs font-extrabold text-white dark:text-slate-950 transition active:scale-95 cursor-pointer"
              >
                Grounded & Ready
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* POPUP MODAL: MYSTERY LUCKY DRAW CAPSULE                  */}
      {/* ======================================================== */}
      {mysteryDrawn && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="frosted-card relative w-full max-w-md rounded-3xl p-6 md:p-8 text-center shadow-2xl border-2 border-emerald-400/40">
            <button
              onClick={() => setMysteryDrawn(null)}
              className="absolute top-5 right-5 grid h-8 w-8 place-items-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-rose-500/10 hover:text-rose-600 transition cursor-pointer"
            >
              <X size={16} />
            </button>

            <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-3xl shadow-lg shadow-emerald-500/30 animate-bounce">
              🌱
            </div>

            <p className="mt-3 font-mono-app text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Sprouty's Memory Vault
            </p>
            <h3 className="mt-1 font-display text-xl font-extrabold text-slate-900 dark:text-white">
              Remember This Win:
            </h3>

            <div className="mt-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-sm font-bold leading-relaxed text-slate-900 dark:text-white shadow-2xs">
              "{mysteryDrawn.text}"
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300 font-medium">
              Sprouty says: "High study anxiety causes temporary cognitive blindness to past victories. You handled this before, and you will handle what's on your desk right now."
            </p>

            <button
              onClick={() => setMysteryDrawn(null)}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 py-3 text-xs font-extrabold text-white shadow-md shadow-emerald-600/25 transition active:scale-95 cursor-pointer"
            >
              <span>Grounding Accepted — Let's Continue</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function DailySparksPage() {
  const { request, refresh } = useData();
  const handleAwardXp = async (xp: number, label: string) => {
    try {
      await request('/api/wellness-completions', {
        method: 'POST',
        body: JSON.stringify({ feedbackMood: `Daily Spark: ${label} (+${xp} XP)` }),
      });
      await refresh();
    } catch {}
  };
  return (
    <AppShell>
      <DailySparks onAwardXp={handleAwardXp} />
    </AppShell>
  );
}
