export function ProgressBar({
  value,
  variant = 'golden',
  className = '',
}: {
  value: number;
  variant?: 'golden' | 'emerald' | 'default';
  className?: string;
}) {
  const safeValue = Math.max(0, Math.min(100, value));
  return (
    <div
      className={`relative h-3.5 w-full overflow-hidden rounded-full ${
        variant === 'golden'
          ? 'bg-black/30 border border-white/20 shadow-inner'
          : 'bg-emerald-950/15 dark:bg-slate-800 border border-emerald-500/20 shadow-inner'
      } p-0.5 ${className}`}
    >
      <div
        className={`h-full rounded-full transition-all duration-500 ease-out ${
          variant === 'golden'
            ? 'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 shadow-md shadow-amber-400/50'
            : 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-sm shadow-emerald-500/30'
        }`}
        style={{ width: `${safeValue}%` }}
      />
    </div>
  );
}
