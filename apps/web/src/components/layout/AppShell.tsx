import { useState, type ReactNode } from 'react';
import { UserButton } from '@clerk/react';
import { Heart, Menu, Sparkles, X } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { AuroraCanvas } from '@/components/aurora-canvas';
import { Logo } from '@/components/layout/Logo';
import { navCategories } from '@/components/layout/NavConfig';
import { SosGroundingModal } from '@/components/layout/SosGroundingModal';
import { NotificationBell } from '@/components/notification-bell';
import { SoundscapeFloatingPlayer } from '@/components/soundscape-player';
import { SproutyFloatingWidget } from '@/components/sprouty';
import { useData } from '@/context/DataContext';

export function AppShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const { user, progress, request, checkIns } = useData();
  const name = user.preferredName || 'there';
  const currentMood = checkIns[0]?.mood || 'Calm';
  const allNavItems = navCategories.flatMap((c) => c.items);

  return (
    <div className="relative flex min-h-screen text-[hsl(var(--foreground))] bg-[hsl(var(--background))] overflow-x-hidden">
      <AuroraCanvas subtle className="fixed inset-0 z-0 pointer-events-none" />
      <SproutyFloatingWidget />
      <SosGroundingModal open={sosOpen} onClose={() => setSosOpen(false)} />

      <aside className="frosted-sidebar fixed inset-y-0 left-0 z-30 hidden h-screen w-[264px] shrink-0 flex-col justify-between overflow-hidden text-[hsl(var(--sidebar-foreground))] md:flex transition-all">
        <div className="flex h-[72px] items-center px-5 border-b border-emerald-500/15 shrink-0">
          <Logo />
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar px-3 py-4 space-y-4">
          {navCategories.map((cat) => (
            <div key={cat.title}>
              <p className="px-3 pb-1.5 font-mono-app text-[10px] font-bold uppercase tracking-wider text-emerald-800/85 dark:text-emerald-400 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/70" />
                {cat.title}
              </p>
              <nav className="space-y-1">
                {cat.items.map(({ href, label, icon: Icon }) => {
                  const active = location === href;
                  return (
                    <Link
                      key={href}
                      href={href}
                      className={`group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-150 ${
                        active
                          ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold shadow-md shadow-emerald-600/20'
                          : 'text-slate-700 dark:text-slate-300 hover:text-emerald-800 dark:hover:text-emerald-200 hover:bg-emerald-500/10 hover:translate-x-0.5'
                      }`}
                    >
                      <Icon
                        size={17}
                        className={`transition-transform duration-150 group-hover:scale-110 ${
                          active
                            ? 'text-white'
                            : 'text-emerald-700/60 dark:text-emerald-400/60 group-hover:text-emerald-700 dark:group-hover:text-emerald-300'
                        }`}
                      />
                      <span className="truncate">{label}</span>
                      {active && <span className="ml-auto h-2 w-2 rounded-full bg-white shadow-xs animate-pulse" />}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        <div className="p-3 shrink-0 border-t border-emerald-500/15">
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-3">
            <div className="flex items-center justify-between">
              <span className="font-mono-app text-[9px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                Companion Streak
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono-app text-[9px] font-bold text-emerald-800 dark:text-emerald-300">
                {currentMood}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-2.5">
              <div className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-tr from-amber-400 to-orange-400 text-white shadow-xs font-bold text-xs">
                🔥
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-lg font-bold leading-none">
                    {Math.max(1, progress.currentStreak)}
                  </span>
                  <span className="text-[11px] font-medium text-[hsl(var(--muted-foreground))]">days</span>
                </div>
                <p className="truncate text-[10px] text-[hsl(var(--muted-foreground))]">Momentum active</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 flex flex-col relative z-10 bg-transparent md:pl-[264px]">
        <header className="frosted-header sticky top-0 z-20 flex h-[72px] items-center justify-between px-5 md:px-10">
          <div className="flex items-center gap-3 md:hidden">
            <button onClick={() => setMobileOpen(true)} className="rounded-xl p-2 hover:bg-[hsl(var(--muted))] cursor-pointer">
              <Menu size={20} />
            </button>
            <Logo compact />
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/8 px-4 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 md:flex shadow-2xs">
            <Sparkles size={13} className="text-emerald-600 dark:text-emerald-400" />
            <span>Study Well, Feel Better, Be your Best</span>
          </div>

          <div className="flex items-center gap-2.5">
            <SoundscapeFloatingPlayer />
            <button
              onClick={() => setSosOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-500/20 dark:text-rose-300 transition cursor-pointer active:scale-95"
              title="Immediate sensory grounding & crisis support"
            >
              <Heart size={14} className="text-rose-500 fill-rose-500/40" />
              <span className="hidden sm:inline">SOS Grounding</span>
            </button>
            <NotificationBell request={request} />
            <span className="hidden text-sm font-semibold md:block text-[hsl(var(--foreground))]">{name}</span>
            <UserButton />
          </div>
        </header>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs md:hidden" onClick={() => setMobileOpen(false)}>
            <div
              className="frosted-sidebar h-full w-[290px] overflow-y-auto p-5 text-[hsl(var(--foreground))] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6 flex items-center justify-between border-b border-emerald-500/15 pb-4">
                <Logo />
                <button onClick={() => setMobileOpen(false)} className="rounded-lg p-1.5 hover:bg-[hsl(var(--muted))]">
                  <X size={20} />
                </button>
              </div>
              <div className="space-y-5">
                {navCategories.map((cat) => (
                  <div key={cat.title}>
                    <p className="px-2 pb-1.5 font-mono-app text-[10px] font-bold uppercase tracking-wider text-emerald-800/70 dark:text-emerald-400/70">
                      {cat.title}
                    </p>
                    <nav className="space-y-1">
                      {cat.items.map(({ href, label, icon: Icon }) => (
                        <Link
                          onClick={() => setMobileOpen(false)}
                          key={href}
                          href={href}
                          className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium ${
                            location === href
                              ? 'bg-emerald-500/15 text-emerald-900 dark:text-emerald-300 font-semibold'
                              : 'opacity-80 hover:bg-emerald-500/8'
                          }`}
                        >
                          <Icon size={17} />
                          {label}
                        </Link>
                      ))}
                    </nav>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="mx-auto w-full max-w-[1280px] px-5 py-7 pb-32 md:px-10 md:py-8 md:pb-36 flex-1">
          {children}
        </div>

        <nav className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-6 border-t border-[hsl(var(--border))] bg-[hsl(var(--card)/0.96)] py-2 backdrop-blur-md md:hidden">
          {allNavItems.slice(0, 6).map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`grid place-items-center gap-1 text-[9px] font-medium ${
                location === href ? 'font-bold text-[hsl(var(--primary))]' : 'text-[hsl(var(--muted-foreground))]'
              }`}
            >
              <Icon size={16} />
              <span className="truncate max-w-[50px]">{label}</span>
            </Link>
          ))}
        </nav>
      </main>
    </div>
  );
}
