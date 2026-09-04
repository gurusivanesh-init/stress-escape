import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Check, Sparkles, Zap, ChevronRight, Award, Volume2, VolumeX } from 'lucide-react';

export interface ExerciseStep {
  title: string;
  instruction: string;
  durationSeconds: number;
  avatarPose: 'ready' | 'stretch-up' | 'neck-tilt' | 'shoulder-roll' | 'wrist-circle' | 'twist' | 'shakeout' | 'celebrate';
  coachTip: string;
}

export interface Routine {
  id: string;
  title: string;
  subtitle: string;
  durationLabel: string;
  iconColor: string;
  steps: ExerciseStep[];
}

const ROUTINES: Routine[] = [
  {
    id: 'desk-reset',
    title: 'Desk De-Stressor',
    subtitle: 'Relieve neck, shoulder, and back tension right at your chair',
    durationLabel: '1 min',
    iconColor: 'text-amber-500',
    steps: [
      {
        title: 'Skyward Reach & Inhale',
        instruction: 'Interlace your fingers, flip your palms upward, and reach toward the ceiling as you take a deep breath in.',
        durationSeconds: 15,
        avatarPose: 'stretch-up',
        coachTip: 'Feel your ribcage open up and spine decompress!',
      },
      {
        title: 'Gentle Neck Tilts',
        instruction: 'Slowly lower your right ear to your right shoulder for 7 seconds, then glide over to the left side.',
        durationSeconds: 15,
        avatarPose: 'neck-tilt',
        coachTip: 'Keep your shoulders completely relaxed—don’t hike them up!',
      },
      {
        title: 'Backward Shoulder Rolls',
        instruction: 'Draw big, smooth circles with both shoulders backward. Up to your ears, then down your back.',
        durationSeconds: 15,
        avatarPose: 'shoulder-roll',
        coachTip: 'Release all that tension built up from leaning into the screen.',
      },
      {
        title: 'Seated Torso Spiral',
        instruction: 'Gently place your right hand on your left knee and look over your left shoulder. Switch halfway through.',
        durationSeconds: 15,
        avatarPose: 'twist',
        coachTip: 'Breathe out as you gently twist your core.',
      },
    ],
  },
  {
    id: 'energy-shakeout',
    title: 'Energy Shakeout',
    subtitle: 'Shake off grogginess, boost blood flow, and reset your brain',
    durationLabel: '1 min',
    iconColor: 'text-emerald-500',
    steps: [
      {
        title: 'Wrist & Hand Flutters',
        instruction: 'Extend both arms and rapidly shake your hands, fingers, and wrists like you are flicking water off them.',
        durationSeconds: 15,
        avatarPose: 'wrist-circle',
        coachTip: 'Shake away typing strain and wake up peripheral nerves!',
      },
      {
        title: 'Full Body Shake & Bounce',
        instruction: 'Stand up if you can! Lightly bounce on your heels and shake your arms and shoulders freely.',
        durationSeconds: 15,
        avatarPose: 'shakeout',
        coachTip: 'Let everything loose! This signals your brain to discharge nervous energy.',
      },
      {
        title: 'High-Knee March or Heel Taps',
        instruction: 'March in place or tap your heels firmly to send fresh oxygenated blood to your brain.',
        durationSeconds: 15,
        avatarPose: 'stretch-up',
        coachTip: 'Pump your arms lightly to get the rhythm flowing!',
      },
      {
        title: 'Deep Centering Breath',
        instruction: 'Place hands over your heart or stomach, inhale deeply through your nose, and exhale with a gentle sigh.',
        durationSeconds: 15,
        avatarPose: 'ready',
        coachTip: 'Feel your heart settle into a steady, calm rhythm.',
      },
    ],
  },
  {
    id: 'eye-posture',
    title: 'Eye & Posture Quick Fix',
    subtitle: 'Relax ocular strain and fix hunching posture in seconds',
    durationLabel: '45 sec',
    iconColor: 'text-indigo-500',
    steps: [
      {
        title: '20-20 Optic Horizon Reset',
        instruction: 'Look away from all screens. Fix your eyes on the furthest object or window you can see.',
        durationSeconds: 15,
        avatarPose: 'ready',
        coachTip: 'Let your focal muscles disengage and soften.',
      },
      {
        title: 'Shoulder Blade Pinch (W-Shape)',
        instruction: 'Pull your elbows down and back to make a "W" shape with your arms, squeezing your shoulder blades together.',
        durationSeconds: 15,
        avatarPose: 'shoulder-roll',
        coachTip: 'Counteract the computer hunch and open your chest!',
      },
      {
        title: 'Palming Eye Soothe',
        instruction: 'Rub your palms vigorously together until warm, then cup them gently over your closed eyes without pressing.',
        durationSeconds: 15,
        avatarPose: 'neck-tilt',
        coachTip: 'Enjoy the soothing warmth and total darkness for a moment.',
      },
    ],
  },
];

// Web Audio API chime player
function playTone(freq: number, type: OscillatorType = 'sine', duration = 0.25) {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {}
}

function playCompleteChime() {
  setTimeout(() => playTone(523.25, 'sine', 0.2), 0);
  setTimeout(() => playTone(659.25, 'sine', 0.2), 150);
  setTimeout(() => playTone(783.99, 'sine', 0.3), 300);
  setTimeout(() => playTone(1046.50, 'sine', 0.4), 450);
}

// Character Avatar SVG with dynamic poses
function CoachAvatar({ pose }: { pose: ExerciseStep['avatarPose'] }) {
  return (
    <div className="relative flex h-44 w-44 items-center justify-center">
      {/* Background Pulse Glow */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-amber-400/20 via-orange-400/10 to-teal-400/20 blur-xl animate-pulse" />

      {/* SVG Animated Milo Coach */}
      <svg
        viewBox="0 0 200 200"
        className="relative h-full w-full drop-shadow-md transition-all duration-500 ease-out"
      >
        {/* Soft Shadow */}
        <ellipse cx="100" cy="180" rx="42" ry="10" fill="currentColor" className="text-black/10 dark:text-white/10" />

        {/* Torso */}
        <path
          d="M 65 125 C 65 105, 135 105, 135 125 L 140 165 C 140 172, 60 172, 60 165 Z"
          fill="hsl(var(--primary))"
        />

        {/* Collar / Athletic stripe */}
        <path d="M 85 110 L 100 128 L 115 110" stroke="hsl(var(--accent))" strokeWidth="4" fill="none" strokeLinecap="round" />

        {/* Head */}
        <circle cx="100" cy="72" r="38" fill="#FED7AA" className="dark:fill-[#FDBA74]" />

        {/* Cute Athletic Headband */}
        <rect x="62" y="52" width="76" height="12" rx="6" fill="hsl(var(--accent))" />
        <circle cx="100" cy="58" r="4" fill="hsl(var(--accent-foreground))" />

        {/* Friendly Face */}
        {pose === 'celebrate' ? (
          <>
            <path d="M 84 72 Q 90 66 96 72" stroke="#431407" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M 104 72 Q 110 66 116 72" stroke="#431407" strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        ) : pose === 'neck-tilt' ? (
          <>
            <circle cx="90" cy="74" r="4" fill="#431407" />
            <circle cx="110" cy="74" r="4" fill="#431407" />
            <circle cx="92" cy="72" r="1.5" fill="white" />
            <circle cx="112" cy="72" r="1.5" fill="white" />
          </>
        ) : (
          <>
            <circle cx="88" cy="72" r="4.5" fill="#431407" />
            <circle cx="112" cy="72" r="4.5" fill="#431407" />
            <circle cx="90" cy="70" r="1.5" fill="white" />
            <circle cx="114" cy="70" r="1.5" fill="white" />
          </>
        )}

        {/* Blushing cheeks */}
        <ellipse cx="80" cy="79" rx="5" ry="3" fill="#FB7185" opacity="0.6" />
        <ellipse cx="120" cy="79" rx="5" ry="3" fill="#FB7185" opacity="0.6" />

        {/* Smile */}
        {pose === 'celebrate' ? (
          <path d="M 88 84 Q 100 98 112 84 Z" fill="#E11D48" />
        ) : pose === 'stretch-up' ? (
          <ellipse cx="100" cy="86" rx="6" ry="7" fill="#431407" />
        ) : (
          <path d="M 91 84 Q 100 93 109 84" stroke="#431407" strokeWidth="3" fill="none" strokeLinecap="round" />
        )}

        {/* Arms / Poses */}
        {pose === 'stretch-up' && (
          <>
            <path d="M 65 115 Q 50 60 70 24" stroke="hsl(var(--primary))" strokeWidth="16" fill="none" strokeLinecap="round" className="animate-bounce" />
            <path d="M 135 115 Q 150 60 130 24" stroke="hsl(var(--primary))" strokeWidth="16" fill="none" strokeLinecap="round" className="animate-bounce" />
            <circle cx="70" cy="22" r="8" fill="#FED7AA" />
            <circle cx="130" cy="22" r="8" fill="#FED7AA" />
          </>
        )}

        {pose === 'neck-tilt' && (
          <>
            <path d="M 65 120 Q 55 145 75 160" stroke="hsl(var(--primary))" strokeWidth="16" fill="none" strokeLinecap="round" />
            <path d="M 135 120 Q 145 145 125 160" stroke="hsl(var(--primary))" strokeWidth="16" fill="none" strokeLinecap="round" />
            <circle cx="75" cy="160" r="8" fill="#FED7AA" />
            <circle cx="125" cy="160" r="8" fill="#FED7AA" />
          </>
        )}

        {pose === 'shoulder-roll' && (
          <>
            <path d="M 65 115 Q 35 120 50 145" stroke="hsl(var(--primary))" strokeWidth="16" fill="none" strokeLinecap="round" />
            <path d="M 135 115 Q 165 120 150 145" stroke="hsl(var(--primary))" strokeWidth="16" fill="none" strokeLinecap="round" />
            <circle cx="50" cy="145" r="8" fill="#FED7AA" />
            <circle cx="150" cy="145" r="8" fill="#FED7AA" />
          </>
        )}

        {pose === 'wrist-circle' && (
          <>
            <path d="M 65 115 Q 40 100 45 80" stroke="hsl(var(--primary))" strokeWidth="16" fill="none" strokeLinecap="round" />
            <path d="M 135 115 Q 160 100 155 80" stroke="hsl(var(--primary))" strokeWidth="16" fill="none" strokeLinecap="round" />
            <circle cx="45" cy="80" r="8" fill="#FED7AA" className="animate-spin origin-center" />
            <circle cx="155" cy="80" r="8" fill="#FED7AA" className="animate-spin origin-center" />
          </>
        )}

        {pose === 'twist' && (
          <>
            <path d="M 65 115 Q 90 130 115 130" stroke="hsl(var(--primary))" strokeWidth="16" fill="none" strokeLinecap="round" />
            <path d="M 135 115 Q 160 140 145 155" stroke="hsl(var(--primary))" strokeWidth="16" fill="none" strokeLinecap="round" />
            <circle cx="115" cy="130" r="8" fill="#FED7AA" />
            <circle cx="145" cy="155" r="8" fill="#FED7AA" />
          </>
        )}

        {pose === 'shakeout' && (
          <>
            <path d="M 65 115 Q 35 130 30 110" stroke="hsl(var(--primary))" strokeWidth="16" fill="none" strokeLinecap="round" className="animate-pulse" />
            <path d="M 135 115 Q 165 130 170 110" stroke="hsl(var(--primary))" strokeWidth="16" fill="none" strokeLinecap="round" className="animate-pulse" />
            <circle cx="30" cy="110" r="8" fill="#FED7AA" />
            <circle cx="170" cy="110" r="8" fill="#FED7AA" />
          </>
        )}

        {pose === 'celebrate' && (
          <>
            <path d="M 65 115 Q 40 70 55 45" stroke="hsl(var(--primary))" strokeWidth="16" fill="none" strokeLinecap="round" />
            <path d="M 135 115 Q 160 70 145 45" stroke="hsl(var(--primary))" strokeWidth="16" fill="none" strokeLinecap="round" />
            <circle cx="55" cy="45" r="8" fill="#FED7AA" />
            <circle cx="145" cy="45" r="8" fill="#FED7AA" />
          </>
        )}

        {pose === 'ready' && (
          <>
            <path d="M 65 120 Q 55 145 75 160" stroke="hsl(var(--primary))" strokeWidth="16" fill="none" strokeLinecap="round" />
            <path d="M 135 120 Q 145 145 125 160" stroke="hsl(var(--primary))" strokeWidth="16" fill="none" strokeLinecap="round" />
            <circle cx="75" cy="160" r="8" fill="#FED7AA" />
            <circle cx="125" cy="160" r="8" fill="#FED7AA" />
          </>
        )}
      </svg>
    </div>
  );
}

export function MovementCoach({ onComplete }: { onComplete?: () => void }) {
  const [selectedRoutine, setSelectedRoutine] = useState<Routine>(ROUTINES[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [secondsRemaining, setSecondsRemaining] = useState(ROUTINES[0].steps[0].durationSeconds);
  const [isFinished, setIsFinished] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const timerRef = useRef<number | null>(null);

  const currentStep = selectedRoutine.steps[currentStepIndex] || selectedRoutine.steps[0];
  const progressPercent = ((currentStep.durationSeconds - secondsRemaining) / currentStep.durationSeconds) * 100;
  const overallProgress = ((currentStepIndex + (currentStep.durationSeconds - secondsRemaining) / currentStep.durationSeconds) / selectedRoutine.steps.length) * 100;

  // Handle routine change
  const selectRoutine = (r: Routine) => {
    setSelectedRoutine(r);
    setCurrentStepIndex(0);
    setSecondsRemaining(r.steps[0].durationSeconds);
    setIsPlaying(false);
    setIsFinished(false);
  };

  // Timer Tick
  useEffect(() => {
    if (!isPlaying || isFinished) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = window.setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          // Advance to next step
          if (currentStepIndex + 1 < selectedRoutine.steps.length) {
            if (soundEnabled) playTone(587.33, 'sine', 0.2); // D5 chime
            setCurrentStepIndex((idx) => idx + 1);
            return selectedRoutine.steps[currentStepIndex + 1].durationSeconds;
          } else {
            // Finished routine!
            setIsFinished(true);
            setIsPlaying(false);
            if (soundEnabled) playCompleteChime();
            return 0;
          }
        }
        if (prev <= 4 && soundEnabled) {
          playTone(440, 'triangle', 0.1); // subtle tick
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, isFinished, currentStepIndex, selectedRoutine, soundEnabled]);

  const togglePlay = () => {
    if (isFinished) {
      setCurrentStepIndex(0);
      setSecondsRemaining(selectedRoutine.steps[0].durationSeconds);
      setIsFinished(false);
      setIsPlaying(true);
      return;
    }
    setIsPlaying(!isPlaying);
  };

  const nextStep = () => {
    if (currentStepIndex + 1 < selectedRoutine.steps.length) {
      if (soundEnabled) playTone(587.33, 'sine', 0.2);
      setCurrentStepIndex((idx) => idx + 1);
      setSecondsRemaining(selectedRoutine.steps[currentStepIndex + 1].durationSeconds);
    } else {
      setIsFinished(true);
      setIsPlaying(false);
      if (soundEnabled) playCompleteChime();
    }
  };

  const restartRoutine = () => {
    setCurrentStepIndex(0);
    setSecondsRemaining(selectedRoutine.steps[0].durationSeconds);
    setIsFinished(false);
    setIsPlaying(false);
  };

  return (
    <div className="mt-6 space-y-6">
      {/* Routine Tabs */}
      <div className="flex flex-wrap gap-2">
        {ROUTINES.map((routine) => {
          const isSelected = selectedRoutine.id === routine.id;
          return (
            <button
              key={routine.id}
              onClick={() => selectRoutine(routine)}
              className={`flex items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-xs font-semibold transition ${
                isSelected
                  ? 'border-[hsl(var(--ring))] bg-[hsl(var(--secondary)/.6)] text-[hsl(var(--foreground))] shadow-sm'
                  : 'border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:border-[hsl(var(--ring)/.5)] hover:text-[hsl(var(--foreground))]'
              }`}
            >
              <Zap size={15} className={routine.iconColor} />
              <span>{routine.title}</span>
              <span className="rounded-full bg-[hsl(var(--muted))] px-2 py-0.5 font-mono-app text-[10px]">
                {routine.durationLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Interactive Stage */}
      <div className="relative overflow-hidden rounded-3xl border border-[hsl(var(--border))] bg-gradient-to-b from-[hsl(var(--card))] to-[hsl(var(--secondary)/.25)] p-6 md:p-8 shadow-sm">
        {/* Header toolbar */}
        <div className="flex items-center justify-between border-b border-[hsl(var(--border))] pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-app text-xs uppercase tracking-wider text-[hsl(var(--ring))]">
              <Sparkles size={14} /> Coach Milo's Active Movement Room
            </span>
            <h3 className="mt-1 font-display text-2xl md:text-3xl">{selectedRoutine.title}</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-2 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
              title={soundEnabled ? 'Mute audio cues' : 'Enable audio cues'}
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
          </div>
        </div>

        {/* Active Session Content */}
        {!isFinished ? (
          <div className="mt-6 grid items-center gap-8 md:grid-cols-[180px_1fr]">
            {/* Milo Animated Character Avatar */}
            <div className="flex flex-col items-center text-center">
              <CoachAvatar pose={isPlaying ? currentStep.avatarPose : 'ready'} />
              <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[hsl(var(--accent)/.2)] px-3 py-1 font-mono-app text-[11px] font-semibold text-[hsl(var(--accent-foreground))]">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                Coach Milo
              </div>
            </div>

            {/* Step Instructions & Speech Bubble */}
            <div className="space-y-4">
              {/* Dialogue Box */}
              <div className="relative rounded-2xl border border-[hsl(var(--ring)/.4)] bg-[hsl(var(--card))] p-5 shadow-sm">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[hsl(var(--muted-foreground))]">
                  <span>
                    Step {currentStepIndex + 1} of {selectedRoutine.steps.length}:{' '}
                    <strong className="text-[hsl(var(--foreground))]">{currentStep.title}</strong>
                  </span>
                  <span className="font-mono-app text-lg font-bold text-[hsl(var(--ring))]">
                    0:{String(secondsRemaining).padStart(2, '0')}
                  </span>
                </div>

                <p className="text-base font-medium leading-relaxed text-[hsl(var(--foreground))]">
                  "{currentStep.instruction}"
                </p>

                {/* Coach Tip pill */}
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-[hsl(var(--secondary)/.5)] px-3.5 py-2 text-xs text-[hsl(var(--muted-foreground))]">
                  <span className="text-sm">💡</span>
                  <span>{currentStep.coachTip}</span>
                </div>

                {/* Step Countdown Bar */}
                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[hsl(var(--muted))]">
                  <div
                    className="h-full bg-gradient-to-r from-[hsl(var(--ring))] to-[hsl(var(--accent))] transition-all duration-300 ease-linear"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Controls */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={togglePlay}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[hsl(var(--primary))] px-6 py-3 text-sm font-semibold text-[hsl(var(--primary-foreground))] shadow-md transition hover:opacity-90 active:scale-95 cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause size={18} /> Pause Coach
                    </>
                  ) : (
                    <>
                      <Play size={18} /> {secondsRemaining < currentStep.durationSeconds ? 'Resume' : 'Start Routine'}
                    </>
                  )}
                </button>

                <button
                  onClick={nextStep}
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-4 py-3 text-sm font-semibold text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))] cursor-pointer"
                >
                  Skip Step <ChevronRight size={16} />
                </button>

                <button
                  onClick={restartRoutine}
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-4 py-3 text-sm font-semibold text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] cursor-pointer"
                  title="Reset from step 1"
                >
                  <RotateCcw size={16} /> Reset
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Finished State */
          <div className="mt-8 flex flex-col items-center text-center">
            <CoachAvatar pose="celebrate" />
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-500/20 px-4 py-1.5 font-mono-app text-xs font-bold text-amber-600 dark:text-amber-400">
              <Award size={16} /> Physical Reset Complete! (+10 XP Earned)
            </div>
            <h4 className="mt-3 font-display text-3xl">Incredible Job! 🎉</h4>
            <p className="mt-2 max-w-md text-sm text-[hsl(var(--muted-foreground))]">
              Coach Milo says: "You’ve released muscle tension, delivered oxygen to your brain cells, and gave your nervous system the break it deserved!"
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={restartRoutine}
                className="inline-flex items-center gap-2 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-5 py-2.5 text-sm font-semibold hover:bg-[hsl(var(--muted))] cursor-pointer"
              >
                <RotateCcw size={16} /> Repeat Routine
              </button>
              {onComplete && (
                <button
                  onClick={onComplete}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[hsl(var(--primary))] px-6 py-2.5 text-sm font-semibold text-[hsl(var(--primary-foreground))] shadow-sm hover:opacity-90 cursor-pointer"
                >
                  <Check size={16} /> Complete & Log Break
                </button>
              )}
            </div>
          </div>
        )}

        {/* Step Progression Indicators */}
        <div className="mt-8 border-t border-[hsl(var(--border))] pt-4">
          <div className="flex items-center justify-between text-xs text-[hsl(var(--muted-foreground))]">
            <span>Routine Breakdown</span>
            <span className="font-mono-app">{Math.round(overallProgress)}% Complete</span>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 md:grid-cols-4">
            {selectedRoutine.steps.map((step, idx) => {
              const isDone = isFinished || idx < currentStepIndex;
              const isCurrent = !isFinished && idx === currentStepIndex;
              return (
                <div
                  key={idx}
                  className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-xs transition ${
                    isCurrent
                      ? 'border-[hsl(var(--ring))] bg-[hsl(var(--secondary)/.6)] font-semibold'
                      : isDone
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-[hsl(var(--border))] bg-[hsl(var(--card))] opacity-60'
                  }`}
                >
                  <span
                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] ${
                      isDone
                        ? 'bg-emerald-500 text-white'
                        : isCurrent
                        ? 'bg-[hsl(var(--ring))] text-white'
                        : 'bg-[hsl(var(--muted))]'
                    }`}
                  >
                    {isDone ? <Check size={12} /> : idx + 1}
                  </span>
                  <span className="truncate">{step.title}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
