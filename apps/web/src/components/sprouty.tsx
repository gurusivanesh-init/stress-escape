import { useState, useEffect } from 'react';
import { Sparkles, Heart, MessageCircle } from 'lucide-react';

export type SproutyMood = 'happy' | 'zen' | 'focused' | 'cheering' | 'sleepy';

interface SproutyProps {
  mood?: SproutyMood;
  size?: 'xs' | 'icon' | 'sm' | 'md' | 'lg' | 'xl';
  interactive?: boolean;
  message?: string;
  className?: string;
  onPet?: () => void;
  forceHover?: boolean;
}

const AFFIRMATIONS = [
  "You don't need to finish everything today. Just take one clear next step. 🌱",
  "Resting is productive fuel for your memory. Be kind to yourself today! ✨",
  "Grades measure your current recall, not your intelligence or worth! 💚",
  "A 5-minute start breaks any wall of procrastination. You've got this! 🚀",
  "Drink some water, drop your shoulders, and breathe deeply. 🍃",
  "Mistakes in practice are just neural pathways learning faster! 🧠",
  "Run your own race at your own pace. Comparison is the thief of peace. 🌸",
  "I'm super proud of you for showing up today! 🥳",
];

// Lightweight web audio chime for tactile feedback
function playChime(freq = 523.25) {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + 0.2);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch {}
}

export function Sprouty({
  mood = 'happy',
  size = 'md',
  interactive = true,
  message,
  className = '',
  onPet,
  forceHover = false,
}: SproutyProps) {
  const [isBlinking, setIsBlinking] = useState(false);
  const [isPetted, setIsPetted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hearts, setHearts] = useState<{ id: number; x: number }[]>([]);
  const [currentAffirmation, setCurrentAffirmation] = useState(
    () => message || AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)]
  );

  const activeHover = isHovered || forceHover;

  // Periodic natural blinking
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 180);
    }, 3600 + Math.random() * 2000);
    return () => clearInterval(blinkInterval);
  }, []);

  const handleTap = () => {
    if (!interactive) return;
    setIsPetted(true);
    playChime(659.25); // E5 pleasant note
    
    // Spawn playful floating heart
    const heartId = Date.now() + Math.random();
    const newHeart = { id: heartId, x: (Math.random() - 0.5) * 36 };
    setHearts(h => [...h.slice(-3), newHeart]);

    // Automatically remove heart after animation completes so it never lingers
    setTimeout(() => {
      setHearts(h => h.filter(item => item.id !== heartId));
    }, 700);

    // Pick new affirmation
    const nextMsg = AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)];
    setCurrentAffirmation(nextMsg);

    if (onPet) onPet();
    setTimeout(() => setIsPetted(false), 500);
  };

  const dimensions = {
    xs: 'w-7 h-7',
    icon: 'w-12 h-12 sm:w-14 sm:h-14',
    sm: 'w-14 h-14',
    md: 'w-22 h-22 sm:w-24 sm:h-24',
    lg: 'w-36 h-36',
    xl: 'w-48 h-48',
  }[size];

  return (
    <div className={`relative inline-flex flex-col items-center select-none ${className}`}>
      {/* Floating Hearts Animation */}
      {hearts.map(h => (
        <span
          key={h.id}
          style={{
            transform: `translateX(${h.x}px)`,
            animation: 'sproutyHeartFloat 0.7s ease-out forwards',
          }}
          className="pointer-events-none absolute -top-4 text-sm z-30 select-none"
        >
          💖
        </span>
      ))}

      {/* Mascot SVG Body */}
      <div
        onClick={handleTap}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`relative ${dimensions} transition-all duration-300 ease-out cursor-pointer ${
          activeHover ? 'scale-110 -translate-y-1.5 rotate-2' : interactive ? 'hover:scale-105 active:scale-95' : ''
        } ${isPetted ? 'scale-115 -rotate-3' : ''}`}
        title={interactive ? 'Tap Sprouty for daily wisdom!' : undefined}
      >
        {/* Soft Ambient Shadow */}
        <div className={`absolute -bottom-1 inset-x-3 h-3 rounded-full bg-emerald-950/15 dark:bg-black/30 blur-xs transition-all ${
          activeHover ? 'scale-90 opacity-40' : ''
        }`} />

        <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-md overflow-visible">
          <defs>
            {/* Body Radiant Gradient */}
            <linearGradient id="sproutyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="60%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>

            {/* Belly Soft Gradient */}
            <linearGradient id="bellyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ECFDF5" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#D1FAE5" stopOpacity="0.75" />
            </linearGradient>

            {/* Leaf Gradient */}
            <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A7F3D0" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>

          {/* SPROUT LEAF ON HEAD (Perks up and wiggles excitedly on hover) */}
          <g className={`origin-[60px_35px] transition-transform duration-500 ease-in-out ${
            activeHover ? 'rotate-12 scale-115' : 'animate-pulse'
          }`}>
            {/* Stem */}
            <path
              d="M 60 38 Q 60 22 58 16"
              stroke="#047857"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
            {/* Left Leaf */}
            <path
              d="M 58 18 C 42 12 40 2 54 6 C 58 10 58 16 58 18 Z"
              fill="url(#leafGrad)"
              stroke="#047857"
              strokeWidth="1.5"
            />
            {/* Right Leaf */}
            <path
              d="M 59 16 C 75 10 77 0 64 4 C 59 8 59 14 59 16 Z"
              fill="url(#leafGrad)"
              stroke="#047857"
              strokeWidth="1.5"
            />
            {/* Little Bloom Flower (Glows brighter on hover) */}
            <circle cx="58" cy="8" r={activeHover ? 4.5 : 3} fill="#FBBF24" className="transition-all" />
            <circle cx="58" cy="8" r={activeHover ? 2.5 : 1.5} fill="#F59E0B" />
            {activeHover && (
              <circle cx="58" cy="8" r="8" fill="#FDE047" opacity="0.45" className="animate-ping" />
            )}
          </g>

          {/* MAIN JELLY BEAN BODY */}
          <path
            d="M 32 48 C 32 30 88 30 88 48 C 96 66 94 92 84 98 C 72 104 48 104 36 98 C 26 92 24 66 32 48 Z"
            fill="url(#sproutyGrad)"
            stroke="#047857"
            strokeWidth="2.5"
          />

          {/* BELLY PATCH */}
          <path
            d="M 44 60 C 44 50 76 50 76 60 C 78 74 76 90 60 92 C 44 90 42 74 44 60 Z"
            fill="url(#bellyGrad)"
          />

          {/* ROSY BLUSH CHEEKS (Brighten into cheerful rosy pink on hover) */}
          <ellipse
            cx="38"
            cy="67"
            rx={activeHover ? 6.5 : 5}
            ry={activeHover ? 4 : 3}
            fill="#FB7185"
            opacity={activeHover ? 0.95 : 0.6}
            className="transition-all duration-300"
          />
          <ellipse
            cx="82"
            cy="67"
            rx={activeHover ? 6.5 : 5}
            ry={activeHover ? 4 : 3}
            fill="#FB7185"
            opacity={activeHover ? 0.95 : 0.6}
            className="transition-all duration-300"
          />

          {/* EYES (Happy anime sparkle eyes on hover, blinking, zen, or cheerful manga) */}
          {activeHover ? (
            // Joyful Happy Crescent Anime Eyes with Twinkling Golden Star catchlights
            <g className="transition-all duration-200">
              <path d="M 43 60 Q 49 53 55 60" stroke="#064E3B" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path d="M 65 60 Q 71 53 77 60" stroke="#064E3B" strokeWidth="3" strokeLinecap="round" fill="none" />
              {/* Twinkling star sparkle lights */}
              <circle cx="49" cy="50" r="1.8" fill="#FBBF24" />
              <circle cx="71" cy="50" r="1.8" fill="#FBBF24" />
            </g>
          ) : isBlinking || mood === 'sleepy' ? (
            // Closed happy curved lines
            <g stroke="#064E3B" strokeWidth="2.5" strokeLinecap="round" fill="none">
              <path d="M 44 59 Q 49 64 54 59" />
              <path d="M 66 59 Q 71 64 76 59" />
            </g>
          ) : mood === 'zen' ? (
            // Zen peaceful arc
            <g stroke="#064E3B" strokeWidth="2.5" strokeLinecap="round" fill="none">
              <path d="M 44 61 Q 49 57 54 61" />
              <path d="M 66 61 Q 71 57 76 61" />
            </g>
          ) : (
            // Sparkly Big Manga Eyes
            <g>
              {/* Left Eye */}
              <ellipse cx="49" cy="58" rx="4.5" ry="6" fill="#064E3B" />
              <circle cx="47.5" cy="55.5" r="2" fill="white" />
              <circle cx="51" cy="60" r="1" fill="white" />

              {/* Right Eye */}
              <ellipse cx="71" cy="58" rx="4.5" ry="6" fill="#064E3B" />
              <circle cx="69.5" cy="55.5" r="2" fill="white" />
              <circle cx="73" cy="60" r="1" fill="white" />
            </g>
          )}

          {/* SMILE (Happy open smile with cute pink tongue on hover / cheering) */}
          {activeHover || isPetted || mood === 'cheering' ? (
            <g className="transition-all duration-200">
              <path
                d="M 52 66 Q 60 77 68 66 Z"
                fill="#E11D48"
                stroke="#064E3B"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M 55 72 Q 60 69 65 72 Q 60 76 55 72 Z"
                fill="#FDA4AF"
              />
            </g>
          ) : (
            <path
              d="M 55 67 Q 60 72 65 67"
              fill="none"
              stroke="#064E3B"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}

          {/* TINY WAVING HANDS (Waving excitedly on hover / pet) */}
          <ellipse
            cx="26"
            cy={activeHover ? 65 : 70}
            rx="4.5"
            ry="6.5"
            fill="#10B981"
            stroke="#047857"
            strokeWidth="1.5"
            className={`transition-all duration-300 origin-[26px_70px] ${
              activeHover || isPetted ? 'animate-bounce -rotate-12' : ''
            }`}
          />
          <ellipse
            cx="94"
            cy={activeHover ? 65 : 70}
            rx="4.5"
            ry="6.5"
            fill="#10B981"
            stroke="#047857"
            strokeWidth="1.5"
            className={`transition-all duration-300 origin-[94px_70px] ${
              activeHover || isPetted ? 'animate-bounce rotate-12' : ''
            }`}
          />
        </svg>
      </div>

      {/* Interactive Speech Bubble / Wisdom Banner */}
      {interactive && (
        <div className="relative mt-3 max-w-[280px] rounded-2xl border border-emerald-500/25 bg-[hsl(var(--card))] p-3 text-center shadow-md animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rotate-45 border-t border-l border-emerald-500/25 bg-[hsl(var(--card))]" />
          <p className="text-xs font-medium leading-relaxed text-[hsl(var(--foreground))]">
            "{currentAffirmation}"
          </p>
          <div className="mt-2 flex items-center justify-center gap-2 text-[10px] font-mono-app font-bold text-emerald-600 dark:text-emerald-400">
            <Sparkles size={11} />
            <span>Tap Sprouty to pet & get wisdom</span>
          </div>
        </div>
      )}
    </div>
  );
}

// Persistent, spacious bottom-right companion widget
export function SproutyFloatingWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isBtnHovered, setIsBtnHovered] = useState(false);
  const [breathePhase, setBreathePhase] = useState<'Inhale' | 'Hold' | 'Exhale' | null>(null);
  const [breatheSec, setBreatheSec] = useState(4);
  const [bubbles, setBubbles] = useState<boolean[]>([false, false, false, false, false, false]);

  const popMiniBubble = (idx: number) => {
    if (bubbles[idx]) return;
    const next = [...bubbles];
    next[idx] = true;
    setBubbles(next);
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440 + idx * 60, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch {}
  };

  const startQuickBreath = () => {
    if (breathePhase) {
      setBreathePhase(null);
      return;
    }
    setBreathePhase('Inhale');
    setBreatheSec(4);
  };

  useEffect(() => {
    if (!breathePhase) return;
    const interval = setInterval(() => {
      setBreatheSec(s => {
        if (s <= 1) {
          if (breathePhase === 'Inhale') {
            setBreathePhase('Hold');
            return 4;
          } else if (breathePhase === 'Hold') {
            setBreathePhase('Exhale');
            return 4;
          } else {
            setBreathePhase('Inhale');
            return 4;
          }
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [breathePhase]);

  return (
    <>
      {/* Subtle backdrop overlay to easily dismiss when tapping outside */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/15 backdrop-blur-[0.5px]"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-7 z-50 select-none">
        {/* Expanded Floating Companion Card */}
        {isOpen && (
          <div className="relative z-50 mb-3 w-[320px] max-w-[calc(100vw-2.5rem)] rounded-3xl border border-emerald-500/30 bg-[hsl(var(--card)/0.96)] p-5 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-5 duration-200">
            <div className="flex items-center justify-between border-b border-[hsl(var(--border))] pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">🌱</span>
                <div>
                  <span className="font-mono-app text-[9px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    AI Pocket Companion
                  </span>
                  <h4 className="font-display text-base font-bold">Sprouty</h4>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-full p-1 text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Sprouty Mascot with Pet Reaction - Prominent & Expressive */}
            <div className="py-2.5 flex justify-center">
              <Sprouty size="md" mood={breathePhase ? 'zen' : 'happy'} interactive={true} />
            </div>

            {/* Deep Chat Action Button */}
            <a
              href="/emoai"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 py-2.5 px-4 text-xs font-bold text-white shadow-md shadow-emerald-500/20 hover:opacity-95 active:scale-98 transition cursor-pointer"
            >
              <MessageCircle size={15} /> Chat with Sprouty
            </a>

            {/* Quick 10-Second Breath Sync */}
            <div className="mt-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-center">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                  10-Sec Box Breathing
                </span>
                <button
                  onClick={startQuickBreath}
                  className="font-mono-app text-[10px] font-bold text-emerald-600 hover:underline cursor-pointer"
                >
                  {breathePhase ? 'Stop' : 'Start'}
                </button>
              </div>

              {breathePhase && (
                <div className="mt-3 flex flex-col items-center">
                  <div
                    className={`grid h-16 w-16 place-items-center rounded-full transition-all duration-1000 ${
                      breathePhase === 'Inhale'
                        ? 'scale-110 bg-emerald-400/30 text-emerald-700'
                        : breathePhase === 'Hold'
                        ? 'scale-100 bg-amber-400/30 text-amber-700'
                        : 'scale-75 bg-teal-400/20 text-teal-700'
                    }`}
                  >
                    <span className="font-mono-app text-lg font-bold">{breatheSec}</span>
                  </div>
                  <p className="mt-2 font-mono-app text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-300">
                    {breathePhase}…
                  </p>
                </div>
              )}
            </div>

            {/* Mini Tactile Pop Pad */}
            <div className="mt-3 border-t border-[hsl(var(--border))] pt-3">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[hsl(var(--muted-foreground))] mb-1.5">
                <span>Quick Tension Pop:</span>
                <button
                  onClick={() => setBubbles([false, false, false, false, false, false])}
                  className="text-[10px] text-emerald-600 hover:underline cursor-pointer"
                >
                  Reset
                </button>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {bubbles.map((popped, i) => (
                  <button
                    key={i}
                    onClick={() => popMiniBubble(i)}
                    className={`h-7 rounded-lg transition-all cursor-pointer ${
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
        )}

        {/* Cute Circular Floating Mascot Button with Hover Reaction */}
        <div className="relative flex items-center justify-end">
          {/* Animated cute speech bubble pill on hover */}
          {!isOpen && (
            <div
              className={`pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-2xl border border-emerald-500/35 bg-white/95 dark:bg-slate-900/95 px-3.5 py-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300 shadow-xl backdrop-blur-md transition-all duration-300 flex items-center gap-1.5 ${
                isBtnHovered ? 'opacity-100 translate-x-0 scale-100 pointer-events-auto' : 'opacity-0 translate-x-3 scale-90 pointer-events-none'
              }`}
            >
              <span className="animate-bounce">✨</span>
              <span>Sprouty says hi! Tap for companion 🌱</span>
              <div className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-3 h-3 rotate-45 border-r border-t border-emerald-500/35 bg-white/95 dark:bg-slate-900/95" />
            </div>
          )}

          <button
            onClick={() => setIsOpen(!isOpen)}
            onMouseEnter={() => setIsBtnHovered(true)}
            onMouseLeave={() => setIsBtnHovered(false)}
            className="relative z-50 group flex h-16 w-16 sm:h-[70px] sm:w-[70px] items-center justify-center rounded-full border-2 border-emerald-500/45 bg-[hsl(var(--card)/0.95)] hover:bg-[hsl(var(--card))] shadow-2xl shadow-emerald-950/20 dark:shadow-black/60 backdrop-blur-xl transition-all duration-300 hover:scale-110 active:scale-95 ring-4 ring-emerald-500/20 hover:ring-emerald-500/40 cursor-pointer overflow-visible"
            title={isOpen ? 'Close Sprouty' : 'Sprouty — Tap for companion & calming reset 🌱'}
            aria-label="Sprouty Companion"
          >
            {/* Subtle soft glowing aura behind avatar */}
            <div className="absolute inset-1 rounded-full bg-gradient-to-tr from-emerald-500/20 to-teal-400/25 blur-xs group-hover:from-emerald-500/30 group-hover:to-teal-400/40 transition-all" />

            <div className="relative flex items-center justify-center">
              <Sprouty size="icon" interactive={false} mood={isOpen ? 'zen' : 'happy'} forceHover={isBtnHovered} />
              <span className="absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 shadow-xs animate-pulse" />
            </div>
          </button>
        </div>
      </div>
    </>
  );
}

// Export alias for direct EmoAI avatar branding
export { Sprouty as EmoAIAvatar, SproutyFloatingWidget as EmoAIFloatingWidget };
