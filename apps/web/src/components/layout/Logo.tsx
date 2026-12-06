import { useAuth } from '@clerk/react';
import { Link } from 'wouter';

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  const { isSignedIn } = useAuth();
  return (
    <Link
      href={isSignedIn ? '/home' : '/landing'}
      className={`group flex items-center gap-2.5 transition hover:opacity-95 ${
        light ? 'text-[hsl(var(--sidebar-foreground))]' : 'text-[hsl(var(--foreground))]'
      }`}
    >
      <div className="relative grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-400 text-white shadow-md shadow-emerald-500/25 transition-transform duration-200 group-hover:scale-105">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5 drop-shadow-xs"
        >
          <path d="M12 22v-9" />
          <path d="M12 13c0-4.5 3.5-7.5 8.5-7.5-1 5.5-3.5 7.5-8.5 7.5Z" fill="currentColor" fillOpacity="0.25" />
          <path d="M12 16c0-3.5-3-5.5-6.5-5.5.8 4.5 2.5 5.5 6.5 5.5Z" fill="currentColor" fillOpacity="0.25" />
        </svg>
        <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-white dark:ring-slate-900" />
      </div>
      {!compact && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-lg font-bold tracking-tight text-[hsl(var(--foreground))]">
              Stress Escape
            </span>
          </div>
          <span className="font-mono-app text-[9px] font-bold tracking-wider text-emerald-600 dark:text-emerald-400 uppercase">
            Plan Better • Feel Brighter
          </span>
        </div>
      )}
    </Link>
  );
}
