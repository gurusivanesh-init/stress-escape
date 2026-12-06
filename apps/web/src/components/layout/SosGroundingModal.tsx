import { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function SosGroundingModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [step, setStep] = useState(0);
  if (!open) return null;

  const groundingSteps = [
    {
      count: '5',
      title: 'Things you can SEE',
      desc: 'Look around right now. Notice 5 distinct objects in your room (e.g. a pen, a clock, pattern on the wall, the window, your shoes).',
      icon: '👀',
    },
    {
      count: '4',
      title: 'Things you can FEEL',
      desc: 'Feel the texture of your clothes, the solid ground under your feet, the desk surface, or your hands resting on your lap.',
      icon: '✋',
    },
    {
      count: '3',
      title: 'Things you can HEAR',
      desc: 'Listen closely. Notice 3 sounds: the hum of a fan, birds outside, your own breath, or distant traffic.',
      icon: '👂',
    },
    {
      count: '2',
      title: 'Things you can SMELL',
      desc: 'Take a gentle breath in. Can you smell fresh air, book paper, or pencil graphite? If not, recall your favorite calming scent.',
      icon: '👃',
    },
    {
      count: '1',
      title: 'Thing you can TASTE',
      desc: 'Sip a drop of water or simply notice the taste in your mouth. Bring your awareness back into the present moment.',
      icon: '👅',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-3xl border border-emerald-500/30 bg-[hsl(var(--card))] p-6 shadow-2xl md:p-8">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 grid h-8 w-8 place-items-center rounded-full bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--destructive)/0.15)] hover:text-[hsl(var(--destructive))] transition cursor-pointer"
        >
          <X size={16} />
        </button>

        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-rose-500/10 text-rose-600 font-bold text-sm">
            🆘
          </span>
          <div>
            <p className="font-mono-app text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              Immediate Relief
            </p>
            <h2 className="font-display text-2xl font-bold">Sensory Grounding (5-4-3-2-1)</h2>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{groundingSteps[step].icon}</span>
            <div>
              <span className="font-mono-app text-xs font-bold text-emerald-700 dark:text-emerald-300">
                Step {step + 1} of 5
              </span>
              <h3 className="font-display text-lg font-bold">
                {groundingSteps[step].count} — {groundingSteps[step].title}
              </h3>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[hsl(var(--foreground))] opacity-85">
            {groundingSteps[step].desc}
          </p>

          <div className="mt-5 flex items-center justify-between">
            <button
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="text-xs font-semibold text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] disabled:opacity-30 cursor-pointer"
            >
              Previous
            </button>
            <div className="flex gap-1">
              {groundingSteps.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all ${
                    i === step ? 'w-5 bg-emerald-500' : 'w-2 bg-slate-300 dark:bg-slate-700'
                  }`}
                />
              ))}
            </div>
            {step < groundingSteps.length - 1 ? (
              <Button onClick={() => setStep((s) => s + 1)} className="text-xs py-1.5 px-3">
                Next <ArrowRight size={13} />
              </Button>
            ) : (
              <Button onClick={onClose} className="text-xs py-1.5 px-3">
                I'm Grounded ✓
              </Button>
            )}
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[hsl(var(--muted)/0.5)] p-3 text-xs">
          <p className="font-semibold text-[hsl(var(--foreground))]">Need to talk to someone right now?</p>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-emerald-700 dark:text-emerald-400 font-mono-app">
            <span>
              📞 <strong>Tele-MANAS</strong>: 14416 / 1800-891-4416
            </span>
            <span>
              📞 <strong>KIRAN</strong>: 1800-599-0019
            </span>
          </div>
          <p className="mt-1 text-[11px] text-[hsl(var(--muted-foreground))]">
            Free, confidential 24/7 student mental health support across India.
          </p>
        </div>
      </div>
    </div>
  );
}
