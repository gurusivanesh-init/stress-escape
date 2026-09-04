import { type ReactNode, type FormEvent, createContext, useContext, useEffect, useMemo, useState } from 'react';
import { ClerkProvider, RedirectToSignIn, SignIn, SignUp, UserButton, useAuth, useUser } from '@clerk/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Link, Route, Switch, Router as WouterRouter, useLocation } from 'wouter';
import {
  ArrowRight, Award, Bell, BookOpen, Brain, Check, ChevronRight, CircleHelp, CloudSun,
  Flame, Headphones, Home as HomeIcon, ListTodo, LockKeyhole, Menu, MessageCircle,
  Music2, Pause, Play, Plus, Settings as SettingsIcon, ShieldCheck, Sparkles, Sun,
  Target, TimerReset, Trash2, Trophy, UserRound, Volume2, Wind, X, Zap, LogOut,
  Search, Star, CheckCircle2, ChevronLeft, RefreshCw, Compass, Gamepad2, Repeat, Link2,
  Users, ChevronDown, ChevronUp, HelpCircle,
} from 'lucide-react';
import { MovementCoach } from '@/components/movement-coach';
import { Games } from '@/pages/games';
import { PeerCollaboration } from '@/pages/peer-collab';
import { NotificationBell } from '@/components/notification-bell';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import './index.css';

const queryClient = new QueryClient();
const clerkKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined;

type Task = { id: number; title: string; description?: string | null; dueAt?: string | null; status: string; priority: string };
type Topic = { id: number; name: string; detail?: string | null; priority: number; completed: boolean; difficulty: string };
type Exam = { id: number; subject: string; examAt?: string | null; difficulty: string; topics: Topic[] };
type MusicSong = { id: number; title: string; artist: string; durationSeconds: number; audioUrl: string; isFavorite: boolean };
type Recommendation = { exam?: Exam | null; topic?: Topic | null; allCompleted?: boolean; hoursLeft?: number | null; mood: string; availableMinutes: number; plannedMinutes: number; breakMinutes: number; breakType: string; reason: string };
type Bootstrap = {
  user: { id: number; clerkId: string; email?: string | null; preferredName?: string | null };
  preferences: { studyDuration: number; breakType: string; musicPreference: string; aiPersonalization: boolean; notifications: boolean; theme: string };
  progress: { totalXp: number; currentStreak: number; studyMinutes: number; tasksCompleted: number; wellnessCompleted: number; scenariosCompleted: number; lastActiveDate?: string | null };
  tasks: Task[]; exams: Exam[]; checkIns: any[]; memory: any[]; music: MusicSong[]; wellness: any[]; scenarios: any[]; achievements: any[];
};

type DataContextValue = Bootstrap & {
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  request: <T>(path: string, init?: RequestInit) => Promise<T>;
  recommendation: Recommendation | null;
  loadRecommendation: (examId?: number) => Promise<Recommendation | null>;
};
const DataContext = createContext<DataContextValue | null>(null);
function useData() { const value = useContext(DataContext); if (!value) throw new Error('Stress Escape data context is missing'); return value; }

async function apiRequest<T>(getToken: () => Promise<string | null>, user: any, path: string, init: RequestInit = {}) {
  const token = await getToken();
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (user?.primaryEmailAddress?.emailAddress) headers.set('x-user-email', user.primaryEmailAddress.emailAddress);
  if (user?.firstName) headers.set('x-user-name', user.firstName);
  const response = await fetch(path, { ...init, headers, credentials: 'include' });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try { const body = await response.json(); message = body.message || message; } catch {}
    throw new Error(message);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

function DataProvider({ children }: { children: ReactNode }) {
  const { isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const [data, setData] = useState<Bootstrap | null>(null);
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const request = async <T,>(path: string, init: RequestInit = {}) => apiRequest<T>(getToken, user, path, init);
  const refresh = async () => {
    if (!isSignedIn) { setData(null); setLoading(false); return; }
    setError(null);
    try {
      const next = await request<Bootstrap>('/api/bootstrap');
      setData(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load your space');
    } finally {
      setLoading(false);
    }
  };
  const loadRecommendation = async (examId?: number) => {
    if (!isSignedIn) return null;
    try {
      const activeId = examId || (typeof window !== 'undefined' ? Number(localStorage.getItem('stress_escape_active_exam_id') || 0) : 0);
      const query = activeId ? `?examId=${activeId}` : '';
      const next = await request<Recommendation>(`/api/adaptive/recommendation${query}`);
      setRecommendation(next);
      return next;
    } catch {
      return null;
    }
  };
  useEffect(() => { void refresh(); }, [isSignedIn, user?.id]);
  useEffect(() => { if (data?.preferences.theme === 'dark') document.documentElement.classList.add('dark'); else document.documentElement.classList.remove('dark'); }, [data?.preferences.theme]);

  const value = useMemo(() => ({ ...(data || { user: { id: 0, clerkId: '' }, preferences: { studyDuration: 25, breakType: 'choice', musicPreference: 'ambient', aiPersonalization: true, notifications: true, theme: 'light' }, progress: { totalXp: 0, currentStreak: 0, studyMinutes: 0, tasksCompleted: 0, wellnessCompleted: 0, scenariosCompleted: 0 }, tasks: [], exams: [], checkIns: [], memory: [], music: [], wellness: [], scenarios: [], achievements: [] }), loading, error, refresh, request, recommendation, loadRecommendation }), [data, loading, error, recommendation]);
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

function Button({ children, onClick, variant = 'primary', className = '', type = 'button', disabled = false }: { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'quiet' | 'outline' | 'danger'; className?: string; type?: 'button' | 'submit'; disabled?: boolean }) {
  const styles = { primary: 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90', quiet: 'bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))]', outline: 'border border-[hsl(var(--border))] bg-transparent text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]', danger: 'bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]' }[variant];
  return <button type={type} onClick={onClick} disabled={disabled} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}>{children}</button>;
}
function Logo({ light = false }: { light?: boolean }) { return <Link href="/home" className={`flex items-center gap-2.5 ${light ? 'text-[hsl(var(--sidebar-foreground))]' : 'text-[hsl(var(--foreground))]'}`}><span className="grid h-9 w-9 place-items-center rounded-[13px] bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]"><Wind size={19} /></span><span className="font-display text-lg font-semibold">Stress Escape</span></Link>; }
const navItems = [
  { href: '/home', label: 'Today', icon: HomeIcon },
  { href: '/tasks', label: 'Tasks', icon: ListTodo },
  { href: '/exam-mode', label: 'Exam mode', icon: BookOpen },
  { href: '/games', label: 'Games', icon: Gamepad2 },
  { href: '/peer', label: 'Peer Collab', icon: Users },
  { href: '/music', label: 'Music', icon: Headphones },
  { href: '/wellness', label: 'Reset room', icon: Wind },
];
const moreItems = [
  { href: '/emoai', label: 'EmoAI', icon: MessageCircle },
  { href: '/scenarios', label: 'Scenarios', icon: Brain },
  { href: '/progress', label: 'Progress', icon: Trophy },
  { href: '/profile', label: 'Profile', icon: UserRound },
  { href: '/settings', label: 'Settings', icon: SettingsIcon },
];

function AppShell({ children }: { children: ReactNode }) {
  const [location] = useLocation(); const [mobileOpen, setMobileOpen] = useState(false); const { user, progress, request } = useData();
  const name = user.preferredName || 'there';
  const nav = [...navItems, ...moreItems];
  return <div className="page-shell grain flex min-h-screen text-[hsl(var(--foreground))]">
    <aside className="sticky top-0 hidden h-screen w-[244px] shrink-0 flex-col justify-between overflow-y-auto bg-[hsl(var(--sidebar))] px-4 py-6 text-[hsl(var(--sidebar-foreground))] md:flex"><div><div className="px-2 pb-9"><Logo light /></div><p className="px-3 pb-3 font-mono-app text-[10px] uppercase tracking-[.18em] opacity-50">Your space</p><nav className="space-y-1">{navItems.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${location === href ? 'bg-[hsl(var(--sidebar-accent))] font-semibold' : 'opacity-70 hover:bg-[hsl(var(--sidebar-accent))]'}`}><Icon size={17}/>{label}</Link>)}</nav><p className="px-3 pb-3 pt-8 font-mono-app text-[10px] uppercase tracking-[.18em] opacity-50">Keep going</p><nav className="space-y-1">{moreItems.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${location === href ? 'bg-[hsl(var(--sidebar-accent))] font-semibold' : 'opacity-70 hover:bg-[hsl(var(--sidebar-accent))]'}`}><Icon size={17}/>{label}</Link>)}</nav></div><div className="rounded-2xl border border-[hsl(var(--sidebar-border))] bg-[hsl(var(--sidebar-accent)/.55)] p-3.5"><span className="font-mono-app text-[10px] uppercase tracking-wider opacity-50">This week</span><div className="mt-2 flex items-end gap-1.5"><span className="font-display text-3xl">{Math.max(1, progress.currentStreak)}</span><span className="pb-1 text-xs opacity-60">day return streak</span></div></div></aside>
    <main className="min-w-0 flex-1"><header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-[hsl(var(--border))] bg-[hsl(var(--background)/.9)] px-5 backdrop-blur-md md:px-10"><div className="flex items-center gap-3 md:hidden"><button onClick={() => setMobileOpen(true)} className="rounded-lg p-2"><Menu size={20}/></button><Logo/></div><div className="hidden items-center gap-2 text-sm text-[hsl(var(--muted-foreground))] md:flex"><span className="h-2 w-2 rounded-full bg-[hsl(var(--accent))]"/>Your private student space</div><div className="flex items-center gap-3"><NotificationBell request={request}/><span className="hidden text-sm font-semibold md:block">{name}</span><UserButton/></div></header>{mobileOpen && <div className="fixed inset-0 z-50 bg-black/20 md:hidden" onClick={() => setMobileOpen(false)}><div className="h-full w-[280px] bg-[hsl(var(--sidebar))] p-5 text-[hsl(var(--sidebar-foreground))]" onClick={e => e.stopPropagation()}><div className="mb-8 flex items-center justify-between"><Logo light/><button onClick={() => setMobileOpen(false)}><X size={20}/></button></div><nav className="space-y-1">{nav.map(({ href, label, icon: Icon }) => <Link onClick={() => setMobileOpen(false)} key={href} href={href} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm opacity-80"><Icon size={17}/>{label}</Link>)}</nav></div></div>}<div className="mx-auto max-w-[1280px] px-5 py-7 pb-24 md:px-10 md:py-10 md:pb-12">{children}</div><nav className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-7 border-t border-[hsl(var(--border))] bg-[hsl(var(--card)/.96)] py-2 backdrop-blur-md md:hidden">{navItems.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={`grid place-items-center gap-1 text-[9px] ${location === href ? 'font-semibold' : 'text-[hsl(var(--muted-foreground))]'}`}><Icon size={16}/>{label}</Link>)}</nav></main>
  </div>;
}
function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) { return <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div>{eyebrow && <p className="mb-2 font-mono-app text-[10px] uppercase tracking-[.2em] text-[hsl(var(--muted-foreground))]">{eyebrow}</p>}<h1 className="font-display text-4xl leading-[1.05] tracking-tight md:text-5xl">{title}</h1>{description && <p className="mt-3 max-w-xl text-sm leading-6 text-[hsl(var(--muted-foreground))]">{description}</p>}</div>{action}</div>; }
function Card({ children, className = '' }: { children: ReactNode; className?: string }) { return <div className={`rounded-[26px] border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-5 md:p-6 ${className}`}>{children}</div>; }
function ProgressBar({ value }: { value: number }) { return <div className="h-2 overflow-hidden rounded-full bg-[hsl(var(--muted))]"><div className="h-full rounded-full bg-[hsl(var(--accent))] transition-all" style={{ width: `${Math.max(0, Math.min(100, value))}%` }}/></div>; }

function Landing() { const [, setLocation] = useLocation(); return <div className="page-shell paper-grid"><header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-10"><Logo/><Button variant="outline" onClick={() => setLocation('/login')}>Log in</Button></header><section className="mx-auto grid max-w-7xl items-center gap-12 px-6 pb-20 pt-14 md:grid-cols-[1.05fr_.95fr] md:px-10"><div><p className="mb-5 inline-flex rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--card)/.7)] px-3 py-1.5 font-mono-app text-[10px] uppercase tracking-[.14em]">A quieter way through exam season</p><h1 className="max-w-2xl font-display text-6xl leading-[.94] md:text-8xl">Find your next <em className="text-[hsl(var(--ring))]">clear</em> step.</h1><p className="mt-7 max-w-lg text-lg leading-8 text-[hsl(var(--muted-foreground))]">An adaptive student space that turns check-ins, workload, music breaks and focused study into one loop.</p><div className="mt-9 flex gap-3"><Button onClick={() => setLocation('/register')}>Create your space <ArrowRight size={16}/></Button><Button variant="outline" onClick={() => setLocation('/login')}>I already have an account</Button></div><div className="mt-10 flex gap-5 text-xs text-[hsl(var(--muted-foreground))]"><span className="flex items-center gap-2"><LockKeyhole size={14}/>Privacy-first memory</span><span className="flex items-center gap-2"><TimerReset size={14}/>Adaptive breaks</span></div></div><Card className="rotate-1 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"><p className="font-mono-app text-[10px] uppercase tracking-widest opacity-60">THE CORE LOOP</p><div className="mt-6 space-y-3 text-lg"><div>🧠 Check in</div><div>↓</div><div>🎯 Adapt the next session</div><div>↓</div><div>📚 Study</div><div>↓</div><div>🎵 Take a music break</div><div>↓</div><div>💬 Re-check with EmoAI</div></div></Card></section></div>; }

function AuthPage({ mode }: { mode: 'login' | 'register' }) { const register = mode === 'register'; return <div className="min-h-screen grid lg:grid-cols-[.8fr_1.2fr] bg-[hsl(var(--background))]"><div className="hidden bg-[hsl(var(--primary))] p-10 text-[hsl(var(--primary-foreground))] lg:flex lg:flex-col lg:justify-between"><Logo light/><div><p className="font-mono-app text-xs uppercase tracking-widest opacity-50">Stress Escape</p><h1 className="mt-4 max-w-lg font-display text-6xl leading-none">Study smart. Relax better. Escape stress.</h1><p className="mt-6 max-w-md text-sm leading-6 opacity-65">Your account keeps your own tasks, plans, check-ins and privacy choices separate from everyone else.</p></div><p className="text-xs opacity-50">No diagnosis. No productivity guilt. Just the next useful step.</p></div><div className="grid place-items-center p-6"><div className="w-full max-w-md"><div className="mb-7 lg:hidden"><Logo/></div>{register ? <SignUp routing="path" path="/register" signInUrl="/login" forceRedirectUrl="/setup" /> : <SignIn routing="path" path="/login" signUpUrl="/register" forceRedirectUrl="/setup" />}</div></div></div>; }

function Guard({ children }: { children: ReactNode }) { const { isLoaded, isSignedIn } = useAuth(); const { loading, user } = useData(); if (!isLoaded || (loading && !user.clerkId)) return <div className="min-h-screen grid place-items-center bg-[hsl(var(--background))]"><div className="text-center"><div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[hsl(var(--border))] border-t-[hsl(var(--ring))]"/><p className="mt-4 text-sm text-[hsl(var(--muted-foreground))]">Loading your space…</p></div></div>; if (!isSignedIn) return <RedirectToSignIn redirectUrl="/login"/>; if (!user.preferredName && location.pathname !== '/setup') return <LinkRedirect href="/setup"/>; return <>{children}</>; }
function LinkRedirect({ href }: { href: string }) { const [, setLocation] = useLocation(); useEffect(() => { setLocation(href); }, [href]); return null; }

function Setup() { const { user, request, refresh } = useData(); const [, setLocation] = useLocation(); const [name, setName] = useState(user.preferredName || ''); const [saving, setSaving] = useState(false); const save = async () => { if (!name.trim()) return; setSaving(true); try { await request('/api/profile', { method: 'PATCH', body: JSON.stringify({ preferredName: name.trim() }) }); await refresh(); setLocation('/home'); } finally { setSaving(false); } }; return <div className="min-h-screen grid place-items-center bg-[hsl(var(--background))] p-6"><Card className="w-full max-w-xl p-8 md:p-10"><p className="font-mono-app text-xs uppercase tracking-widest text-[hsl(var(--ring))]">One minute setup</p><h1 className="mt-3 font-display text-5xl">What should we call you?</h1><p className="mt-4 text-sm leading-6 text-[hsl(var(--muted-foreground))]">Only the details you choose are used to personalize Stress Escape.</p><label className="mt-8 block text-sm font-semibold">Preferred name<input autoFocus value={name} onChange={e => setName(e.target.value)} className="mt-2 w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3" placeholder="Your name"/></label><Button className="mt-5 w-full" onClick={() => void save()} disabled={saving || !name.trim()}>{saving ? 'Saving…' : 'Continue'} <ArrowRight size={16}/></Button></Card></div>; }

function CheckIn() { const { request, refresh, loadRecommendation } = useData(); const [, setLocation] = useLocation(); const [activity, setActivity] = useState('Exam Preparation'); const [mood, setMood] = useState('Okay'); const [minutes, setMinutes] = useState(30); const [saving, setSaving] = useState(false); const options = ['Assignment', 'Exam Preparation', 'Project', 'General Study', 'Taking a Break']; const moods = ['Calm', 'Okay', 'Tired', 'Stressed', 'Overwhelmed']; const submit = async () => { setSaving(true); try { await request('/api/check-ins', { method: 'POST', body: JSON.stringify({ activity, mood, availableMinutes: minutes }) }); await refresh(); await loadRecommendation(); setLocation('/home'); } finally { setSaving(false); } }; return <div className="min-h-screen grid place-items-center bg-[hsl(var(--background))] p-6"><Card className="w-full max-w-3xl p-7 md:p-10"><p className="font-mono-app text-xs uppercase tracking-widest text-[hsl(var(--ring))]">Smart check-in</p><h1 className="mt-3 font-display text-5xl">Meet yourself where you are.</h1><div className="mt-9"><p className="text-sm font-semibold">What are you doing?</p><div className="mt-3 flex flex-wrap gap-2">{options.map(item => <button key={item} onClick={() => setActivity(item)} className={`rounded-xl border px-4 py-3 text-sm ${activity === item ? 'border-[hsl(var(--ring))] bg-[hsl(var(--secondary)/.5)]' : 'border-[hsl(var(--border))]'}`}>{item}</button>)}</div></div><div className="mt-8"><p className="text-sm font-semibold">How are you feeling?</p><div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">{moods.map(item => <button key={item} onClick={() => setMood(item)} className={`rounded-xl border p-4 text-sm ${mood === item ? 'border-[hsl(var(--ring))] bg-[hsl(var(--secondary)/.5)]' : 'border-[hsl(var(--border))]'}`}>{item}</button>)}</div></div><div className="mt-8"><label className="text-sm font-semibold">How much time do you have? <span className="font-mono-app text-[hsl(var(--ring))]">{minutes} min</span><input type="range" min="10" max="120" step="5" value={minutes} onChange={e => setMinutes(Number(e.target.value))} className="mt-4 w-full"/></label></div><Button className="mt-8" onClick={() => void submit()} disabled={saving}>{saving ? 'Saving…' : 'Shape my next step'} <ArrowRight size={16}/></Button></Card></div>; }

function Home() {
  const { user, progress, tasks, exams, checkIns, recommendation, loadRecommendation, refresh } = useData();
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const name = user.preferredName || 'there';
  const openTasks = tasks.filter(t => t.status !== 'done').length;
  const activeStoredId = typeof window !== 'undefined' ? Number(localStorage.getItem('stress_escape_active_exam_id') || 0) : 0;
  const activeExams = exams.filter(e => e.topics.length === 0 || e.topics.some(t => !t.completed));
  const activeExam = (activeStoredId ? activeExams.find(e => e.id === activeStoredId) : null) || recommendation?.exam || activeExams[0] || null;
  const currentMood = checkIns[0]?.mood || 'Not checked in';

  useEffect(() => {
    void loadRecommendation();
    void refresh();
  }, []);

  const start = async () => {
    if (!recommendation?.topic) {
      setLocation('/exam-mode');
      return;
    }
    setLoading(true);
    await loadRecommendation(activeExam?.id);
    setLoading(false);
    setLocation('/study');
  };

  return (
    <AppShell>
      <PageHeading
        eyebrow="Your next clear step"
        title={`Good to see you, ${name}.`}
        description="Stress Escape adapts the next move around your workload, check-in and available time."
        action={<Button onClick={() => setLocation('/check-in')}>Check in <ArrowRight size={16}/></Button>}
      />
      <div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
        <Card className="bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-mono-app text-[10px] uppercase tracking-widest opacity-60">Recommended next step</p>
              </div>
              <h2 className="mt-3 font-display text-4xl">
                {recommendation?.topic?.name || recommendation?.reason || 'Plan your next subject'}
              </h2>
              <p className="mt-3 max-w-xl text-sm opacity-65">
                {recommendation?.topic
                  ? `${recommendation.plannedMinutes} min focus · ${recommendation.breakMinutes} min ${recommendation.breakType} break`
                  : 'All current exam syllabi are completed. Ready for your next move.'}
              </p>
            </div>
            <Target className="text-[hsl(var(--accent))]"/>
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button className="bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]" onClick={() => void start()} disabled={loading}>
              {loading ? 'Preparing…' : (recommendation?.topic ? 'Start session' : 'Plan Next Subject')} <ArrowRight size={16}/>
            </Button>
            {activeExam && (
              <span className="self-center text-xs opacity-60">
                {activeExam.subject}{activeExam.examAt ? ` · ${Math.max(0, Math.ceil((new Date(activeExam.examAt).getTime() - Date.now()) / 86400000))} day(s) left` : ''}
              </span>
            )}
          </div>
        </Card>
        <div className="grid gap-5 sm:grid-cols-3 lg:grid-cols-1">
          <Card><p className="text-xs text-[hsl(var(--muted-foreground))]">Current check-in</p><p className="mt-2 font-display text-3xl">{currentMood}</p></Card>
          <Card><p className="text-xs text-[hsl(var(--muted-foreground))]">Open tasks</p><p className="mt-2 font-display text-3xl">{openTasks}</p></Card>
          <Card><p className="text-xs text-[hsl(var(--muted-foreground))]">XP</p><p className="mt-2 font-display text-3xl">{progress.totalXp}</p></Card>
        </div>
      </div>
      <div className="mt-5 grid gap-5 md:grid-cols-3">
        <Card><div className="flex items-center gap-2"><Flame size={17}/><span className="font-semibold">{Math.max(1, progress.currentStreak)} day streak</span></div><p className="mt-2 text-xs text-[hsl(var(--muted-foreground))]">Personal consistency, not competition.</p></Card>
        <Card><div className="flex items-center gap-2"><TimerReset size={17}/><span className="font-semibold">{progress.studyMinutes} focus minutes</span></div><p className="mt-2 text-xs text-[hsl(var(--muted-foreground))]">Every completed session counts.</p></Card>
        <Card><div className="flex items-center gap-2"><Music2 size={17}/><span className="font-semibold">Music is always optional</span></div><p className="mt-2 text-xs text-[hsl(var(--muted-foreground))]">Use it freely for normal tasks or as a timed exam break.</p></Card>
      </div>
    </AppShell>
  );
}

function Tasks() { const { tasks, request, refresh } = useData(); const [title, setTitle] = useState(''); const [priority, setPriority] = useState('medium'); const [dueAt, setDueAt] = useState(''); const [saving, setSaving] = useState(false); const add = async (e: FormEvent) => { e.preventDefault(); if (!title.trim()) return; setSaving(true); try { await request('/api/tasks', { method: 'POST', body: JSON.stringify({ title, priority, dueAt: dueAt || null }) }); setTitle(''); setDueAt(''); await refresh(); } finally { setSaving(false); } }; const toggle = async (task: Task) => { await request(`/api/tasks/${task.id}`, { method: 'PATCH', body: JSON.stringify({ status: task.status === 'done' ? 'todo' : 'done' }) }); await refresh(); }; const remove = async (id: number) => { await request(`/api/tasks/${id}`, { method: 'DELETE' }); await refresh(); }; return <AppShell><PageHeading eyebrow="Your queue" title="Tasks" description="Regular work stays flexible. No forced timer unless you choose Exam Mode."/><div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]"><Card><h2 className="font-display text-3xl">Add something real.</h2><form onSubmit={add} className="mt-5 space-y-3"><input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Finish project outline" className="w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3 text-sm"/><div className="grid gap-3 sm:grid-cols-2"><select value={priority} onChange={e => setPriority(e.target.value)} className="rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3 text-sm"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select><input type="datetime-local" value={dueAt} onChange={e => setDueAt(e.target.value)} className="rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3 text-sm"/></div><Button type="submit" disabled={saving}><Plus size={16}/>{saving ? 'Adding…' : 'Add task'}</Button></form></Card><div className="space-y-3">{tasks.length === 0 ? <Card className="text-center"><p className="font-display text-3xl">You're all clear.</p><p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Add your first task when something needs a place to live.</p></Card> : tasks.map(task => <Card key={task.id} className="flex items-center gap-4 p-4"><button onClick={() => void toggle(task)} className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border ${task.status === 'done' ? 'bg-[hsl(var(--accent))]' : ''}`}>{task.status === 'done' && <Check size={16}/>}</button><div className="min-w-0 flex-1"><p className={`font-semibold ${task.status === 'done' ? 'line-through opacity-50' : ''}`}>{task.title}</p><p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">{task.dueAt ? new Date(task.dueAt).toLocaleString() : 'No deadline'} · {task.priority}</p></div><button onClick={() => void remove(task.id)} className="rounded-lg p-2 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--destructive))]"><Trash2 size={16}/></button></Card>)}</div></div></AppShell>; }

function ExamMode() {
  const { exams, request, refresh, recommendation, loadRecommendation } = useData();
  const [selectedExamId, setSelectedExamId] = useState<number | null>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('stress_escape_active_exam_id');
      if (stored) return Number(stored);
    }
    return null;
  });
  const [activeTab, setActiveTab] = useState<'plan' | 'checklist'>('plan');
  const [subject, setSubject] = useState('');
  const [examAt, setExamAt] = useState('');
  const [topics, setTopics] = useState('');
  const [newTopicName, setNewTopicName] = useState('');
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  const activeExams = exams.filter(e => e.topics.length === 0 || e.topics.some(t => !t.completed));
  const completedExams = exams.filter(e => e.topics.length > 0 && e.topics.every(t => t.completed));

  // The active exam: strictly from active (incomplete) exams unless explicitly viewing from history
  const activeExam = (selectedExamId ? activeExams.find(e => e.id === selectedExamId) : null) || activeExams[0] || null;
  const viewingCompletedExam = selectedExamId ? completedExams.find(e => e.id === selectedExamId) : null;
  const exam = (activeTab === 'checklist' && viewingCompletedExam) ? viewingCompletedExam : activeExam;
  const allTopicsCompleted = Boolean(exam && exam.topics.length > 0 && exam.topics.every(t => t.completed));

  useEffect(() => {
    void loadRecommendation(activeExam?.id);
    void refresh();
  }, [exams.length, selectedExamId]);

  const handleSelectExam = (id: number) => {
    setSelectedExamId(id);
    if (typeof window !== 'undefined') {
      localStorage.setItem('stress_escape_active_exam_id', String(id));
    }
    void loadRecommendation(id);
  };

  const createExam = async (e: FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;
    setSaving(true);
    try {
      const created = await request<Exam>('/api/exams', {
        method: 'POST',
        body: JSON.stringify({
          subject: subject.trim(),
          examAt: examAt || null,
          topics: topics.split('\n').map((name, i) => ({ name: name.trim(), priority: Math.max(1, 10 - i) })).filter(x => x.name),
        }),
      });
      setSubject('');
      setExamAt('');
      setTopics('');
      if (created?.id) {
        setSelectedExamId(created.id);
        if (typeof window !== 'undefined') {
          localStorage.setItem('stress_escape_active_exam_id', String(created.id));
        }
        await loadRecommendation(created.id);
      }
      await refresh();
      setActiveTab('checklist');
    } finally {
      setSaving(false);
    }
  };

  const deleteExam = async (id: number) => {
    if (!confirm(`Are you sure you want to remove this subject?`)) return;
    await request(`/api/exams/${id}`, { method: 'DELETE' });
    if (typeof window !== 'undefined' && Number(localStorage.getItem('stress_escape_active_exam_id')) === id) {
      localStorage.removeItem('stress_escape_active_exam_id');
    }
    setSelectedExamId(null);
    await refresh();
    await loadRecommendation();
    setActiveTab('plan');
  };

  const addSingleTopic = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTopicName.trim() || !exam) return;
    try {
      await request(`/api/exams/${exam.id}/topics`, {
        method: 'POST',
        body: JSON.stringify({ name: newTopicName.trim(), priority: 5 }),
      });
      setNewTopicName('');
      await refresh();
      await loadRecommendation(exam.id);
    } catch (err) {
      console.error(err);
    }
  };

  const completeTopic = async (topic: Topic) => {
    await request(`/api/topics/${topic.id}`, { method: 'PATCH', body: JSON.stringify({ completed: !topic.completed }) });
    if (exam) {
      const willBeCompleted = !topic.completed;
      const otherTopicsDone = exam.topics.filter(t => t.id !== topic.id).every(t => t.completed);
      if (willBeCompleted && otherTopicsDone) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('stress_escape_active_exam_id');
        }
        setSelectedExamId(null);
        setActiveTab('plan');
      }
    }
    await refresh();
    await loadRecommendation(activeExam?.id);
  };

  const resetAllTopics = async (targetExam?: Exam) => {
    const toReset = targetExam || exam;
    if (!toReset) return;
    setResetting(true);
    try {
      await request(`/api/exams/${toReset.id}/reset-topics`, { method: 'POST' });
      setSelectedExamId(toReset.id);
      if (typeof window !== 'undefined') {
        localStorage.setItem('stress_escape_active_exam_id', String(toReset.id));
      }
      await refresh();
      await loadRecommendation(toReset.id);
      setActiveTab('checklist');
    } finally {
      setResetting(false);
    }
  };

  const isPlanning = activeTab === 'plan' || !exam || (allTopicsCompleted && !viewingCompletedExam);

  return (
    <AppShell>
      <PageHeading
        eyebrow="Adaptive exam mode"
        title={isPlanning ? 'Build Your Exam Schedule' : exam.subject}
        description={
          isPlanning
            ? 'Set your subject, exam date, and syllabus topics to generate a personalized focus & break plan.'
            : 'The plan dynamically prioritizes topics based on your remaining checklist, deadline, and mental energy.'
        }
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setSelectedExamId(null);
              setActiveTab('plan');
            }}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
              isPlanning
                ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]'
                : 'bg-[hsl(var(--card))] border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))]'
            }`}
          >
            + Plan New Subject
          </button>
          {activeExam && (
            <button
              onClick={() => {
                handleSelectExam(activeExam.id);
                setActiveTab('checklist');
              }}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                !isPlanning
                  ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]'
                  : 'bg-[hsl(var(--card))] border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))]'
              }`}
            >
              📚 {activeExam.subject} ({activeExam.topics.filter(t => t.completed).length}/{activeExam.topics.length} done)
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeExams.length > 1 && (
            <select
              value={activeExam?.id || ''}
              onChange={e => {
                handleSelectExam(Number(e.target.value));
                setActiveTab('checklist');
              }}
              className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-2 text-xs font-semibold"
            >
              {activeExams.map(e => (
                <option key={e.id} value={e.id}>
                  {e.subject} ({e.topics.filter(t => t.completed).length}/{e.topics.length} done)
                </option>
              ))}
            </select>
          )}
          <Link href="/check-in">
            <Button>Re-check <ArrowRight size={16} /></Button>
          </Link>
        </div>
      </div>

      {isPlanning ? (
        <Card className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between pb-3 border-b border-[hsl(var(--border))]">
            <h2 className="font-display text-2xl">Create New Exam Subject</h2>
            {exam && (
              <button onClick={() => setActiveTab('checklist')} className="text-xs text-[hsl(var(--muted-foreground))] hover:underline cursor-pointer">
                Back to Checklist
              </button>
            )}
          </div>
          <form onSubmit={createExam} className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="text-sm font-semibold">
              Exam / Subject Name
              <input
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="e.g. Operating Systems or Machine Learning"
                className="mt-2 w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3 text-sm"
                required
              />
            </label>
            <label className="text-sm font-semibold">
              Exam Date & Time
              <input
                type="datetime-local"
                value={examAt}
                onChange={e => setExamAt(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3 text-sm"
              />
            </label>
            <label className="text-sm font-semibold md:col-span-2">
              Syllabus Topics (one per line)
              <textarea
                value={topics}
                onChange={e => setTopics(e.target.value)}
                rows={5}
                placeholder={'CPU Scheduling\nDeadlocks & Semaphore\nVirtual Memory & Paging\nFile Systems'}
                className="mt-2 w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3 text-sm"
                required
              />
            </label>
            <div className="md:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving ? 'Creating Plan…' : 'Launch Adaptive Exam Plan'} <ArrowRight size={16} />
              </Button>
            </div>
          </form>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
          {/* Left Column: Adaptive Plan */}
          <div className="space-y-5">
            <Card className="bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]">
              <div className="flex items-center justify-between">
                <p className="font-mono-app text-[10px] uppercase tracking-widest opacity-60">Current adaptive plan</p>
                {allTopicsCompleted && (
                  <span className="rounded-full bg-[hsl(var(--accent))] px-2.5 py-0.5 text-xs font-bold text-[hsl(var(--accent-foreground))]">
                    ✓ All Completed
                  </span>
                )}
              </div>

              <h2 className="mt-3 font-display text-4xl">
                {recommendation?.topic?.name || (allTopicsCompleted ? `Revision: ${exam.subject}` : 'Choose your next topic')}
              </h2>
              <p className="mt-3 text-sm opacity-75">{recommendation?.reason}</p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href="/study">
                  <Button className="bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]">
                    Start {recommendation?.plannedMinutes || 25} min {allTopicsCompleted ? 'Revision' : 'Session'} <ArrowRight size={16} />
                  </Button>
                </Link>
                <span className="self-center text-xs opacity-60">
                  Then {recommendation?.breakMinutes || 10} min {recommendation?.breakType || 'break'}
                </span>
              </div>
            </Card>

            {/* If all topics completed, show revision & celebration banner */}
            {allTopicsCompleted && (
              <Card className="border border-emerald-500/30 bg-emerald-500/10 p-6 text-emerald-900 dark:text-emerald-300">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl font-bold flex items-center gap-2">
                      🏆 Syllabus Mastered!
                    </h3>
                    <p className="text-xs mt-1 text-[hsl(var(--muted-foreground))]">
                      You've completed all topics for {exam.subject}. Reset topics to run active recall tests or start another subject.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <Button
                      onClick={() => {
                        setSelectedExamId(null);
                        setActiveTab('plan');
                      }}
                      className="bg-emerald-600 text-white text-xs font-semibold"
                    >
                      + Plan Next Subject
                    </Button>
                    <Button variant="outline" onClick={() => void resetAllTopics()} disabled={resetting} className="text-xs">
                      {resetting ? 'Resetting…' : '⚡ Revise & Uncheck Topics (+25 XP)'}
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            {/* Quick add topic form */}
            <Card>
              <h3 className="font-display text-xl">Add Another Topic to {exam.subject}</h3>
              <form onSubmit={addSingleTopic} className="mt-3 flex gap-2">
                <input
                  value={newTopicName}
                  onChange={e => setNewTopicName(e.target.value)}
                  placeholder="e.g. Memory Management or Banker's Algorithm"
                  className="flex-1 rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-2.5 text-xs"
                />
                <Button type="submit" disabled={!newTopicName.trim()}>
                  <Plus size={15} /> Add
                </Button>
              </form>
            </Card>
          </div>

          {/* Right Column: Topics List */}
          <Card>
            <div className="flex items-center justify-between pb-3 border-b border-[hsl(var(--border))]">
              <p className="font-mono-app text-[10px] uppercase tracking-widest text-[hsl(var(--muted-foreground))]">
                Exam Topics ({exam.topics.filter(t => t.completed).length}/{exam.topics.length} done)
              </p>
              <div className="flex items-center gap-3">
                {allTopicsCompleted && (
                  <button
                    onClick={() => void resetAllTopics()}
                    className="text-xs font-semibold text-[hsl(var(--ring))] hover:underline cursor-pointer"
                  >
                    Reset all
                  </button>
                )}
                <button
                  onClick={() => void deleteExam(exam.id)}
                  className="text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--destructive))] transition cursor-pointer"
                  title="Remove this subject when done"
                >
                  Clear Subject
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-2 max-h-[460px] overflow-y-auto pr-1">
              {exam.topics.map(topic => (
                <button
                  key={topic.id}
                  onClick={() => void completeTopic(topic)}
                  className="flex w-full items-center gap-3 rounded-xl bg-[hsl(var(--muted))] p-3 text-left transition hover:bg-[hsl(var(--secondary))] cursor-pointer"
                >
                  <span className={`grid h-7 w-7 place-items-center rounded-full border ${topic.completed ? 'bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]' : ''}`}>
                    {topic.completed && <Check size={14} />}
                  </span>
                  <span className={`text-xs ${topic.completed ? 'line-through opacity-50' : 'font-medium'}`}>
                    {topic.name}
                  </span>
                  <span className="ml-auto font-mono-app text-[10px] opacity-50">
                    P{topic.priority}
                  </span>
                </button>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* COMPLETED SUBJECTS HISTORY SECTION */}
      <div className="mt-12 pt-8 border-t border-[hsl(var(--border))]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-2xl flex items-center gap-2">
              📜 Completed Exam History ({completedExams.length})
            </h3>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
              Syllabi and exam schedules you have fully mastered. Piled up as proof of consistency.
            </p>
          </div>
        </div>

        {completedExams.length === 0 ? (
          <Card className="p-6 text-center text-xs text-[hsl(var(--muted-foreground))] border-dashed">
            <Trophy className="mx-auto mb-2 opacity-30" size={28} />
            <p className="font-semibold text-sm">No completed subjects yet</p>
            <p className="mt-1 opacity-70">
              When you check off all topics in a syllabus, it will automatically pile up here in your revision vault.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {completedExams.map(comp => (
              <Card key={comp.id} className="p-5 flex flex-col justify-between border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50 transition">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                      ✓ Mastered (100%)
                    </span>
                    <button
                      onClick={() => void deleteExam(comp.id)}
                      className="text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--destructive))] transition cursor-pointer p-1"
                      title="Delete from history"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <h4 className="font-display text-xl mt-2">{comp.subject}</h4>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">
                    {comp.topics.length} topics completed: {comp.topics.map(t => t.name).slice(0, 3).join(', ')}{comp.topics.length > 3 ? '...' : ''}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[hsl(var(--border))] flex items-center justify-between">
                  <button
                    onClick={() => void resetAllTopics(comp)}
                    disabled={resetting}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    <span>⚡ Revise Again (+25 XP)</span> <ArrowRight size={13} />
                  </button>
                  <button
                    onClick={() => {
                      handleSelectExam(comp.id);
                      setActiveTab('checklist');
                    }}
                    className="text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] cursor-pointer"
                  >
                    View
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}

function Study() { const { recommendation, request, refresh, loadRecommendation } = useData(); const [, setLocation] = useLocation(); const [seconds, setSeconds] = useState((recommendation?.plannedMinutes || 25) * 60); const [running, setRunning] = useState(false); const [sessionId, setSessionId] = useState<number | null>(null); const planned = recommendation?.plannedMinutes || 25; useEffect(() => { if (!recommendation) void loadRecommendation(); }, []); useEffect(() => { if (!running) return; const id = window.setInterval(() => setSeconds(s => Math.max(0, s - 1)), 1000); return () => window.clearInterval(id); }, [running]); const start = async () => { const session = await request<any>('/api/study-sessions', { method: 'POST', body: JSON.stringify({ plannedMinutes: planned, examId: recommendation?.exam?.id, topicId: recommendation?.topic?.id }) }); setSessionId(session.id); setRunning(true); }; const finish = async () => { setRunning(false); const actual = Math.max(1, Math.round((planned * 60 - seconds) / 60)); if (sessionId) await request(`/api/study-sessions/${sessionId}`, { method: 'PATCH', body: JSON.stringify({ actualMinutes: actual }) }); await refresh(); setLocation('/break'); }; const mins = String(Math.floor(seconds / 60)).padStart(2, '0'); const secs = String(seconds % 60).padStart(2, '0'); return <AppShell><PageHeading eyebrow="Focused session" title={recommendation?.topic?.name || 'One clear block'} description="You can pause. Finishing the planned session is optional; returning is the win."/><div className="mx-auto max-w-2xl"><Card className="text-center p-8 md:p-12"><div className="font-mono-app text-sm text-[hsl(var(--muted-foreground))]">{running ? 'FOCUSING' : 'READY'} · {planned} MINUTES</div><div className="mt-8 font-mono-app text-7xl tracking-tight md:text-8xl">{mins}:{secs}</div><p className="mt-5 text-sm text-[hsl(var(--muted-foreground))]">{sessionId ? 'Your session is being tracked.' : 'Starting the session creates a real study-session record.'}</p><div className="mt-8 flex justify-center gap-3">{!sessionId ? <Button onClick={() => void start()}><Play size={16}/>Start</Button> : <Button variant="outline" onClick={() => setRunning(v => !v)}>{running ? <Pause size={16}/> : <Play size={16}/>} {running ? 'Pause' : 'Resume'}</Button>}<Button variant="quiet" onClick={() => void finish()} disabled={!sessionId}>Finish session</Button></div></Card></div></AppShell>; }

function BreakPage() {
  const { recommendation, request, refresh, music } = useData();
  const [, setLocation] = useLocation();
  const [type, setType] = useState(recommendation?.breakType || 'music');
  const [selected, setSelected] = useState<MusicSong | null>(null);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);
  useEffect(() => () => audio?.pause(), [audio]);
  const activeTrack = selected || music[0] || null;
  const finish = async () => {
    try {
      await request('/api/break-sessions', {
        method: 'POST',
        body: JSON.stringify({
          type,
          plannedMinutes: recommendation?.breakMinutes || 10,
          actualMinutes: recommendation?.breakMinutes || 10,
        }),
      });
      await refresh();
      setLocation('/recheck');
    } catch (err) {
      console.error(err);
    }
  };
  return (
    <AppShell>
      <PageHeading eyebrow="Break is part of the plan" title="Choose your reset" description="Music has no timer outside Exam Mode. Here it is one adaptive break option." />
      <div className="grid gap-5 md:grid-cols-3">
        <button onClick={() => setType('music')} className={`rounded-[26px] border p-6 text-left ${type === 'music' ? 'border-[hsl(var(--ring))] bg-[hsl(var(--secondary)/.4)]' : 'border-[hsl(var(--border))] bg-[hsl(var(--card))]'}`}>
          <Music2 />
          <h2 className="mt-5 font-display text-3xl">Music</h2>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">{recommendation?.breakMinutes || 10} min adaptive break</p>
        </button>
        <button onClick={() => setType('wellness')} className={`rounded-[26px] border p-6 text-left ${type === 'wellness' ? 'border-[hsl(var(--ring))] bg-[hsl(var(--secondary)/.4)]' : 'border-[hsl(var(--border))] bg-[hsl(var(--card))]'}`}>
          <Wind />
          <h2 className="mt-5 font-display text-3xl">Wellness</h2>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Breathing or grounding</p>
        </button>
        <button onClick={() => setType('movement')} className={`rounded-[26px] border p-6 text-left ${type === 'movement' ? 'border-[hsl(var(--ring))] bg-[hsl(var(--secondary)/.4)]' : 'border-[hsl(var(--border))] bg-[hsl(var(--card))]'}`}>
          <Zap />
          <h2 className="mt-5 font-display text-3xl">Move</h2>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">A short physical reset</p>
        </button>
      </div>
      {type === 'music' && (
        <Card className="mt-5">
          {activeTrack ? (
            <div className="space-y-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="flex-1">
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">Playing</p>
                  <h2 className="mt-1 font-display text-3xl">{activeTrack.title}</h2>
                  <p className="text-sm text-[hsl(var(--muted-foreground))]">{activeTrack.artist}</p>
                </div>
                <audio controls src={activeTrack.audioUrl} className="w-full md:w-[420px]" />
              </div>
              {music.length > 1 && (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-[hsl(var(--border))]">
                  {music.map(song => (
                    <button
                      key={song.id}
                      onClick={() => setSelected(song)}
                      className={`px-3 py-1.5 rounded-xl text-xs border transition ${song.id === activeTrack.id ? 'border-[hsl(var(--ring))] bg-[hsl(var(--secondary)/.5)] font-semibold' : 'border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]'}`}
                    >
                      {song.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-[hsl(var(--muted-foreground))]">No songs loaded yet. Explore the Music tab to add tracks.</p>
          )}
        </Card>
      )}
      {type === 'movement' && (
        <MovementCoach onComplete={() => void finish()} />
      )}
      {type === 'wellness' && (
        <Card className="mt-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono-app text-xs uppercase tracking-wider text-[hsl(var(--ring))]">Mind & Breath Grounding</p>
              <h3 className="font-display text-2xl">Reset Room Breathing</h3>
            </div>
            <Link href="/wellness">
              <Button variant="outline" className="text-xs">Open Full Reset Room <ArrowRight size={14} /></Button>
            </Link>
          </div>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            Take 4 calm counts in through your nose, hold for 4, exhale for 4, and hold empty for 4. Head to the Reset Room for interactive visual guides.
          </p>
        </Card>
      )}
      <div className="mt-6 flex items-center justify-between border-t border-[hsl(var(--border))] pt-5">
        <p className="text-xs text-[hsl(var(--muted-foreground))]">Done resting? Ready for your next focus session?</p>
        <Button onClick={() => void finish()}>Finish break <ArrowRight size={16} /></Button>
      </div>
    </AppShell>
  );
}

function Recheck() { const [, setLocation] = useLocation(); return <div className="min-h-screen grid place-items-center bg-[hsl(var(--background))] p-6"><Card className="w-full max-w-2xl text-center p-9"><Sparkles className="mx-auto"/><h1 className="mt-5 font-display text-5xl">Ready to adapt again?</h1><p className="mt-4 text-sm text-[hsl(var(--muted-foreground))]">A new check-in changes the next recommendation. You are not locked into the first plan.</p><Button className="mt-7" onClick={() => setLocation('/check-in')}>Re-check in <ArrowRight size={16}/></Button></Card></div>; }

function Music() {
  const { music, request, refresh } = useData();
  const [current, setCurrent] = useState<MusicSong | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Array<{ title: string; artist: string; audioUrl: string; durationSeconds: number; isFullLength?: boolean }>>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeTab, setActiveTab] = useState<'library' | 'search' | 'spotify' | 'custom'>('library');
  const [addingUrl, setAddingUrl] = useState<string | null>(null);
  const [isLooping, setIsLooping] = useState(true);
  const [spotifySearchInput, setSpotifySearchInput] = useState('');

  // Custom song form
  const [customTitle, setCustomTitle] = useState('');
  const [customArtist, setCustomArtist] = useState('');
  const [customAudioUrl, setCustomAudioUrl] = useState('');
  const [isAddingCustom, setIsAddingCustom] = useState(false);

  const presets = ['Lofi Study Beats', 'Deep Focus Piano', 'Rain & Thunder', 'Binaural Alpha Waves', 'Chill Anime Lofi', 'Classical Concentration'];

  const curatedSpotifyLaunchers = [
    { name: 'Deep Focus', category: 'Study & Flow', uri: 'https://open.spotify.com/playlist/37i9dQZF1DWZeKCadgRdKQ', desc: 'Calm ambient lofi & instrumental post-rock for deep focus blocks.' },
    { name: 'Lofi Study Beats', category: 'Focus Lo-Fi', uri: 'https://open.spotify.com/playlist/37i9dQZF1DXdLEN7aqioXM', desc: 'Soft beats for coding, reading, and continuous problem solving.' },
    { name: 'Peaceful Piano', category: 'De-Stress', uri: 'https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO', desc: 'Gentle acoustic piano to soothe sympathetic nervous system spikes.' },
    { name: 'Stress Relief & Calming', category: 'Mental Reset', uri: 'https://open.spotify.com/playlist/37i9dQZF1DWXe9gFZP0gtP', desc: 'Low-BPM harmonic textures to relieve exam dread.' },
    { name: 'Tamil & Indian Acoustic Lofi', category: 'Soundtracks', uri: 'https://open.spotify.com/playlist/37i9dQZF1DX0XUfTFmZeZw', desc: 'Relaxing regional acoustic renditions and soothing soundtracks.' },
    { name: 'Binaural Alpha Waves (432Hz)', category: 'Brainwave Sync', uri: 'https://open.spotify.com/playlist/37i9dQZF1DX3Ogo9pFvBkY', desc: 'Nature soundscapes and frequency tones for memory consolidation.' },
  ];

  const runSearch = async (query: string) => {
    const term = query.trim();
    if (!term) return;
    setSearchQuery(term);
    setIsSearching(true);
    setActiveTab('search');
    try {
      const data = await request<{ results: Array<{ title: string; artist: string; audioUrl: string; durationSeconds: number; isFullLength?: boolean }> }>(`/api/music/search?q=${encodeURIComponent(term)}`);
      setSearchResults(data.results || []);
    } catch {
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const addTrackToSpace = async (track: { title: string; artist: string; audioUrl: string; durationSeconds: number }) => {
    setAddingUrl(track.audioUrl);
    try {
      await request('/api/music', {
        method: 'POST',
        body: JSON.stringify({
          title: track.title,
          artist: track.artist,
          audioUrl: track.audioUrl,
          durationSeconds: track.durationSeconds || 240,
        }),
      });
      await refresh();
      setActiveTab('library');
    } finally {
      setAddingUrl(null);
    }
  };

  const addCustomTrack = async (e: FormEvent) => {
    e.preventDefault();
    const url = customAudioUrl.trim();
    if (!customTitle.trim() || !url) return;
    setIsAddingCustom(true);
    try {
      await request('/api/music', {
        method: 'POST',
        body: JSON.stringify({
          title: customTitle.trim(),
          artist: customArtist.trim() || 'Custom Stream',
          audioUrl: url,
          durationSeconds: 300,
        }),
      });
      await refresh();
      setCustomTitle('');
      setCustomArtist('');
      setCustomAudioUrl('');
      setActiveTab('library');
    } finally {
      setIsAddingCustom(false);
    }
  };

  const removeTrack = async (id: number) => {
    await request(`/api/music/${id}`, { method: 'DELETE' });
    if (current?.id === id) setCurrent(null);
    await refresh();
  };

  const toggleFavorite = async (song: MusicSong) => {
    await request(`/api/music/${song.id}`, { method: 'PATCH', body: JSON.stringify({ isFavorite: !song.isFavorite }) });
    await refresh();
  };

  return (
    <AppShell>
      <PageHeading
        eyebrow="Adaptive music & reset engine"
        title="Music Escape"
        description="Dual-engine audio: 30-second Dopamine Sprints for tight 5-min study breaks, and 1-click Spotify Launchers for full-length deep listening."
      />

      {/* RATIONALE BANNER */}
      <Card className="mb-6 border-emerald-500/30 bg-emerald-500/10 p-5 text-xs text-emerald-950 dark:text-emerald-200">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white font-bold">
              ⚡
            </div>
            <div>
              <p className="font-bold text-sm">Adaptive Break Strategy:</p>
              <p className="mt-0.5 text-xs opacity-85 leading-relaxed">
                <strong>5–10 Min Tight Break:</strong> Don't get stuck on 1 slow track. Sample 10–20 song choruses with <strong>30s Dopamine Sprints</strong> to reboot energy.<br />
                <strong>15–30+ Min Deep Break:</strong> Jump straight into <strong>Spotify Deep Listening</strong> for full uninterrupted albums.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab(activeTab === 'spotify' ? 'library' : 'spotify')}
            className="shrink-0 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 cursor-pointer shadow-sm"
          >
            {activeTab === 'spotify' ? '⚡ Open 30s Sprint' : '🟢 Open Spotify Deep Hub'}
          </button>
        </div>
      </Card>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('library')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${activeTab === 'library' ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]' : 'bg-[hsl(var(--card))] border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))]'}`}
          >
            ⚡ 30s Sprint Space ({music.length})
          </button>
          <button
            onClick={() => setActiveTab('search')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${activeTab === 'search' ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]' : 'bg-[hsl(var(--card))] border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))]'}`}
          >
            Search Any Song
          </button>
          <button
            onClick={() => setActiveTab('spotify')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition flex items-center gap-1.5 cursor-pointer ${activeTab === 'spotify' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-[hsl(var(--card))] border border-[hsl(var(--border))] text-emerald-600 dark:text-emerald-400 hover:border-emerald-500/50'}`}
          >
            <span>Spotify Deep Listening 🟢</span>
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${activeTab === 'custom' ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]' : 'bg-[hsl(var(--card))] border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))]'}`}
          >
            + Add Custom MP3
          </button>
        </div>

        <form
          onSubmit={e => { e.preventDefault(); void runSearch(searchQuery); }}
          className="flex min-w-[280px] max-w-md items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" size={16} />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search Radhimaa, Anirudh, Lofi..."
              className="w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] py-2.5 pl-9 pr-3 text-sm"
            />
          </div>
          <Button type="submit" disabled={isSearching || !searchQuery.trim()}>
            {isSearching ? '…' : 'Search'}
          </Button>
        </form>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <span className="self-center text-xs font-semibold text-[hsl(var(--muted-foreground))]">Quick themes:</span>
        {presets.map(p => (
          <button
            key={p}
            onClick={() => void runSearch(p)}
            className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-1.5 text-xs text-[hsl(var(--foreground))] transition hover:border-[hsl(var(--ring))] hover:bg-[hsl(var(--secondary)/.5)] cursor-pointer"
          >
            {p}
          </button>
        ))}
      </div>

      {current && activeTab !== 'spotify' && (
        <Card className="mb-6 border-[hsl(var(--ring)/.4)] bg-[hsl(var(--card))] p-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[hsl(var(--accent)/.2)] text-[hsl(var(--accent-foreground))]">
                <Music2 size={24} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[hsl(var(--ring))]">Now Playing</p>
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.2 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    Active Audio
                  </span>
                </div>
                <h3 className="font-display text-2xl">{current.title}</h3>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">
                  {current.artist} · {Math.floor(current.durationSeconds / 60)}:{String(current.durationSeconds % 60).padStart(2, '0')}
                </p>
              </div>
            </div>
            <div className="flex flex-1 items-center gap-3 md:justify-end">
              <a
                href={`https://open.spotify.com/search/${encodeURIComponent(current.title + ' ' + current.artist)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition"
                title="Open full version in Spotify"
              >
                <span>Full Song on Spotify 🟢</span>
              </a>
              <button
                onClick={() => setIsLooping(!isLooping)}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                  isLooping
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : 'border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))]'
                }`}
                title={isLooping ? 'Auto-Loop Enabled' : 'Enable Continuous Looping'}
              >
                <Repeat size={14} /> {isLooping ? 'Looping' : 'Loop Off'}
              </button>
              <audio autoPlay={isPlaying} loop={isLooping} controls src={current.audioUrl} className="w-full md:w-[320px]" />
              <button
                onClick={() => {
                  setCurrent(null);
                  setIsPlaying(false);
                }}
                className="p-1.5 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] cursor-pointer rounded-lg hover:bg-[hsl(var(--muted))]"
                title="Close player"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* SPOTIFY DEEP LISTENING HUB */}
      {activeTab === 'spotify' && (
        <div className="space-y-6">
          <Card className="border-emerald-500/40 bg-[hsl(var(--card))] p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[hsl(var(--border))] pb-5">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-600 text-white font-bold text-xl shadow-sm">
                  🟢
                </div>
                <div>
                  <h3 className="font-display text-2xl">Spotify Deep Break Launcher</h3>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">
                    Launch any song, album, or playlist directly into your Spotify Web or Desktop App for full uninterrupted playback.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href="https://open.spotify.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                >
                  Launch Spotify Web <ArrowRight size={14} />
                </a>
                <a
                  href="spotify:"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--secondary)/.6)] px-3.5 py-2.5 text-xs font-semibold hover:bg-[hsl(var(--secondary))] transition"
                >
                  Open Desktop App 🎧
                </a>
              </div>
            </div>

            {/* Direct Song / Playlist Jump Form */}
            <form
              onSubmit={e => {
                e.preventDefault();
                if (!spotifySearchInput.trim()) return;
                const clean = spotifySearchInput.trim();
                const targetUrl = clean.startsWith('http')
                  ? clean
                  : `https://open.spotify.com/search/${encodeURIComponent(clean)}`;
                window.open(targetUrl, '_blank');
              }}
              className="mt-5 flex flex-col sm:flex-row gap-2"
            >
              <input
                value={spotifySearchInput}
                onChange={e => setSpotifySearchInput(e.target.value)}
                placeholder="Type any song, album, or paste any Spotify link to launch in full player..."
                className="flex-1 rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3 text-xs"
              />
              <Button type="submit" disabled={!spotifySearchInput.trim()} className="bg-emerald-600 text-white hover:bg-emerald-700">
                Open in Spotify 🟢
              </Button>
            </form>
          </Card>

          {/* Curated Deep Listening Playlists */}
          <div>
            <h3 className="font-display text-2xl mb-1">Curated Deep Break Playlists</h3>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mb-4">
              Click any collection to launch it directly into full-length listening mode on Spotify.
            </p>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {curatedSpotifyLaunchers.map((col, idx) => (
                <Card key={idx} className="flex flex-col justify-between p-5 hover:border-emerald-500/50 transition">
                  <div>
                    <span className="font-mono-app text-[9px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      {col.category}
                    </span>
                    <h4 className="mt-2 font-display text-xl">{col.name}</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
                      {col.desc}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[hsl(var(--border))] flex items-center justify-between">
                    <a
                      href={col.uri}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      <span>Play Full on Spotify</span> <ArrowRight size={13} />
                    </a>
                    <span className="text-[10px] text-[hsl(var(--muted-foreground))]">Full Album</span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'custom' && (
        <Card className="mb-6 max-w-xl p-6">
          <div className="flex items-center gap-2">
            <Link2 className="text-[hsl(var(--ring))]" size={20} />
            <h3 className="font-display text-2xl">Add Custom Full Track URL</h3>
          </div>
          <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))] leading-relaxed">
            Paste any direct audio file (ending in <code>.mp3</code>, <code>.m4a</code>, or web radio stream) to play uninterrupted inside your space.
          </p>
          <form onSubmit={addCustomTrack} className="mt-4 space-y-3">
            <input
              required
              value={customTitle}
              onChange={e => setCustomTitle(e.target.value)}
              placeholder="Track title (e.g. My Favorite Focus Track)"
              className="w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-2.5 text-sm"
            />
            <input
              value={customArtist}
              onChange={e => setCustomArtist(e.target.value)}
              placeholder="Artist or Channel (optional)"
              className="w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-2.5 text-sm"
            />
            <input
              required
              type="url"
              value={customAudioUrl}
              onChange={e => setCustomAudioUrl(e.target.value)}
              placeholder="Direct MP3 / Stream audio link (https://...)"
              className="w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-2.5 text-sm"
            />
            <Button type="submit" disabled={isAddingCustom || !customTitle.trim() || !customAudioUrl.trim()}>
              {isAddingCustom ? 'Adding...' : 'Add to My Space'}
            </Button>
          </form>
        </Card>
      )}

      {activeTab === 'search' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">
              {isSearching ? 'Searching...' : searchResults.length ? `Results for "${searchQuery}"` : 'Type a song or artist above'}
            </h2>
            {searchResults.length > 0 && (
              <span className="text-xs text-[hsl(var(--muted-foreground))]">{searchResults.length} tracks found</span>
            )}
          </div>

          {searchResults.length === 0 && !isSearching && searchQuery && (
            <Card className="p-8 text-center text-[hsl(var(--muted-foreground))]">
              <Compass className="mx-auto mb-3 opacity-40" size={32} />
              <p className="text-sm font-semibold">No preview tracks found for "{searchQuery}"</p>
              <p className="mt-2 text-xs leading-5">
                Try different keywords or launch directly in Spotify using the <strong>Spotify Deep Listening</strong> tab.
              </p>
            </Card>
          )}

          <div className="grid gap-3 md:grid-cols-2">
            {searchResults.map((track, i) => (
              <Card key={i} className="flex items-center gap-3 p-4">
                <button
                  onClick={() => {
                    setCurrent({ id: 0, title: track.title, artist: track.artist, audioUrl: track.audioUrl, durationSeconds: track.durationSeconds, isFavorite: false });
                    setIsPlaying(true);
                  }}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[hsl(var(--secondary))] text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))] hover:text-[hsl(var(--accent-foreground))] cursor-pointer"
                  title="Play 30s Dopamine Preview"
                >
                  <Play size={16} />
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="truncate text-sm font-semibold">{track.title}</p>
                    {track.isFullLength ? (
                      <span className="shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                        ✓ Full Track
                      </span>
                    ) : (
                      <span className="shrink-0 rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-600 dark:text-amber-400">
                        ⚡ 30s Sprint
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-[hsl(var(--muted-foreground))]">{track.artist} · {Math.floor(track.durationSeconds / 60)}:{String(track.durationSeconds % 60).padStart(2, '0')}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <a
                    href={`https://open.spotify.com/search/${encodeURIComponent(track.title + ' ' + track.artist)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition"
                    title="Open full track in Spotify"
                  >
                    Full 🟢
                  </a>
                  <Button
                    variant="outline"
                    onClick={() => void addTrackToSpace(track)}
                    disabled={addingUrl === track.audioUrl}
                    className="shrink-0 text-xs py-1.5 px-3"
                  >
                    <Plus size={14} /> {addingUrl === track.audioUrl ? 'Adding...' : 'Add'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'library' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">My Audio Space</h2>
            <span className="text-xs text-[hsl(var(--muted-foreground))]">{music.length} full tracks</span>
          </div>

          {music.length === 0 ? (
            <Card className="p-8 text-center text-[hsl(var(--muted-foreground))]">
              <Headphones className="mx-auto mb-3 opacity-40" size={32} />
              <p className="text-sm">Your space is empty. Switch to the Search tab or choose a theme to add tracks.</p>
            </Card>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {music.map(song => (
                <Card key={song.id} className="flex items-center gap-3 p-4">
                  <button
                    onClick={() => {
                      setCurrent(song);
                      setIsPlaying(true);
                    }}
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl cursor-pointer ${current?.id === song.id ? 'bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]' : 'bg-[hsl(var(--secondary))] text-[hsl(var(--foreground))]'}`}
                  >
                    <Play size={16} />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{song.title}</p>
                    <p className="truncate text-xs text-[hsl(var(--muted-foreground))]">{song.artist} · {Math.floor(song.durationSeconds / 60)}:{String(song.durationSeconds % 60).padStart(2, '0')}</p>
                  </div>
                  <button
                    onClick={() => void toggleFavorite(song)}
                    className={`p-2 transition cursor-pointer ${song.isFavorite ? 'text-amber-500' : 'text-[hsl(var(--muted-foreground))] hover:text-amber-500'}`}
                    title={song.isFavorite ? 'Unfavorite' : 'Favorite'}
                  >
                    <Star size={16} fill={song.isFavorite ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    onClick={() => void removeTrack(song.id)}
                    className="p-2 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--destructive))] cursor-pointer"
                    title="Remove track"
                  >
                    <Trash2 size={15} />
                  </button>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}

interface EmoAIMsg {
  role: string;
  content: string;
  emotion?: string;
  strategy?: string;
  explanation?: string;
  suggestedAction?: {
    label: string;
    actionType: string;
    link: string;
  };
}

function EmoAI() {
  const { request, user } = useData();
  const [, setLocation] = useLocation();
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<EmoAIMsg[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [openXai, setOpenXai] = useState<Record<number, boolean>>({});

  const starters = [
    "I'm feeling really lonely and disconnected today",
    "I'm overwhelmed by family expectations and feel like a disappointment",
    "I had a falling out with someone I care about and can't stop thinking about it",
    "I feel empty and unmotivated in life right now",
    "Why does emotional pain and heartbreak hurt so physically?",
    "I'm feeling anxious and just need someone safe to talk to",
  ];

  useEffect(() => {
    void (async () => {
      const data = await request<any>('/api/conversations');
      setConversationId(data.id);
      setMessages(data.messages || []);
    })();
  }, []);

  const send = async (customText?: string) => {
    const text = (customText || input).trim();
    if (!text || sending) return;
    if (!customText) setInput('');
    setMessages(m => [...m, { role: 'user', content: text }]);
    setSending(true);
    try {
      const result = await request<any>('/api/conversations/messages', {
        method: 'POST',
        body: JSON.stringify({ conversationId, content: text }),
      });
      setConversationId(result.id);
      setMessages(m => [
        ...m,
        {
          role: 'assistant',
          content: result.content,
          emotion: result.emotion,
          strategy: result.strategy,
          explanation: result.explanation,
          suggestedAction: result.suggestedAction,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const toggleXai = (idx: number) => {
    setOpenXai(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <AppShell>
      <PageHeading
        eyebrow="Emotional & Explainable AI (XAI)"
        title="EmoAI Companion"
        description="A psychologically profound, emotionally attuned confidant. Share your feelings, life experiences, personal thoughts, or curiosities—grounded in scientifically proven cognitive neuroscience and Explainable AI."
      />
      <Card className="mx-auto max-w-3xl">
        <div className="min-h-[460px] max-h-[580px] space-y-4 overflow-y-auto pr-1">
          {messages.length === 0 && (
            <div className="space-y-4 rounded-2xl bg-[hsl(var(--secondary)/.35)] p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]">
                  <Sparkles size={20} />
                </span>
                <div>
                  <h3 className="font-display text-xl">Hey {user.preferredName || 'there'}, I'm EmoAI.</h3>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">Deep Emotional Intelligence + Scientifically Proven Cognitive Science</p>
                </div>
              </div>
              <p className="text-sm leading-6 text-[hsl(var(--foreground))]">
                You can talk to me about anything—your personal feelings, loneliness, relationships, family pressure, existential questions, daily life, or study hurdles. Tap a prompt below or tell me what's on your heart:
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {starters.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => void send(s)}
                    className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2 text-xs text-left transition hover:border-[hsl(var(--ring))] hover:bg-[hsl(var(--secondary))] cursor-pointer"
                  >
                    💬 {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message, i) => (
            <div
              key={i}
              className={`space-y-2.5 max-w-[88%] rounded-2xl p-4 text-sm leading-6 ${
                message.role === 'assistant'
                  ? 'bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] border border-[hsl(var(--border))]'
                  : 'ml-auto bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-sm'
              }`}
            >
              {message.role === 'assistant' && message.emotion && (
                <div className="flex flex-wrap items-center gap-1.5 pb-1">
                  <span className="rounded-full bg-[hsl(var(--accent)/.2)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[hsl(var(--accent-foreground))]">
                    🎯 Emotion: {message.emotion}
                  </span>
                  {message.strategy && (
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                      💡 {message.strategy}
                    </span>
                  )}
                </div>
              )}

              <p className="text-sm leading-relaxed">{message.content}</p>

              {message.role === 'assistant' && message.explanation && (
                <div className="mt-2 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-3 text-xs shadow-xs">
                  <button
                    onClick={() => toggleXai(i)}
                    className="flex w-full items-center justify-between font-semibold text-[hsl(var(--ring))] cursor-pointer hover:opacity-80 transition"
                  >
                    <span className="flex items-center gap-1.5">
                      <Brain size={14} className="text-[hsl(var(--accent))]" /> Explainable AI (XAI): Cognitive Science & Evidence
                    </span>
                    {openXai[i] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                  {openXai[i] && (
                    <div className="mt-2 text-xs leading-relaxed text-[hsl(var(--muted-foreground))] border-t border-[hsl(var(--border))] pt-2 space-y-1">
                      <p>
                        🔬 <strong>Cognitive & Neurological Mechanism:</strong> {message.explanation}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {message.role === 'assistant' && message.suggestedAction && (
                <div className="pt-1">
                  <button
                    onClick={() => setLocation(message.suggestedAction!.link)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[hsl(var(--primary))] px-3.5 py-1.5 text-xs font-semibold text-[hsl(var(--primary-foreground))] hover:opacity-90 transition cursor-pointer shadow-sm"
                  >
                    {message.suggestedAction.label} <ArrowRight size={13} />
                  </button>
                </div>
              )}
            </div>
          ))}

          {sending && (
            <div className="inline-flex items-center gap-2 rounded-2xl bg-[hsl(var(--muted))] px-4 py-3 text-xs text-[hsl(var(--muted-foreground))]">
              <span className="h-2 w-2 animate-ping rounded-full bg-[hsl(var(--accent))]" />
              EmoAI is formulating an emotionally attuned response…
            </div>
          )}
        </div>

        <div className="mt-5 flex gap-2">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') void send(); }}
            placeholder="Share your feelings, personal thoughts, what's happening, or ask anything…"
            className="min-w-0 flex-1 rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3 text-sm"
          />
          <Button onClick={() => void send()} disabled={sending || !input.trim()} className="cursor-pointer">
            {sending ? '…' : 'Send'}
          </Button>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-[hsl(var(--muted-foreground))]">
          <span className="flex items-center gap-2">
            <ShieldCheck size={14} /> Explainable AI (XAI) active · Privacy-first.
          </span>
          <Button
            variant="outline"
            onClick={async () => {
              await request('/api/conversations', { method: 'DELETE' });
              setConversationId(null);
              setMessages([]);
            }}
          >
            Clear chat
          </Button>
        </div>
      </Card>
    </AppShell>
  );
}

function Wellness() {
  const { wellness, request, refresh } = useData();
  const [activeActivity, setActiveActivity] = useState<any | null>(null);
  const [boxPhase, setBoxPhase] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Hold (empty)'>('Inhale');
  const [boxCountdown, setBoxCountdown] = useState(4);
  const [boxCycles, setBoxCycles] = useState(0);
  const [deskStepChecks, setDeskStepChecks] = useState([false, false, false, false, false]);
  const [reflectionHeavy, setReflectionHeavy] = useState('');
  const [reflectionAction, setReflectionAction] = useState('');
  const [completedFeedback, setCompletedFeedback] = useState<string | null>(null);

  // Box Breathing Interval
  useEffect(() => {
    if (!activeActivity || activeActivity.kind !== 'breathing') return;
    const interval = window.setInterval(() => {
      setBoxCountdown(c => {
        if (c > 1) return c - 1;
        setBoxPhase(p => {
          if (p === 'Inhale') return 'Hold';
          if (p === 'Hold') return 'Exhale';
          if (p === 'Exhale') return 'Hold (empty)';
          setBoxCycles(cy => cy + 1);
          return 'Inhale';
        });
        return 4;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [activeActivity]);

  const finishActivity = async (activityId: number, feedbackMsg: string) => {
    await request('/api/wellness-completions', {
      method: 'POST',
      body: JSON.stringify({ activityId, feedbackMood: 'Reset completed' }),
    });
    await refresh();
    setCompletedFeedback(feedbackMsg);
    setActiveActivity(null);
    setBoxCycles(0);
    setDeskStepChecks([false, false, false, false, false]);
    setReflectionHeavy('');
    setReflectionAction('');
  };

  const deskSteps = [
    { title: '20-20-20 Eye Reset', desc: 'Look at something 20 feet away for 20 seconds to relax optic focus.' },
    { title: 'Hand & Wrist Release', desc: 'Interlace fingers, roll wrists in circles, and flex palms outward.' },
    { title: 'Neck & Trapezius Drop', desc: 'Slowly drop right ear to right shoulder, hold 5s, then repeat on the left.' },
    { title: 'Posture Alignment', desc: 'Plant feet flat, roll shoulders back and down, uncross your legs.' },
    { title: 'Hydration Check', desc: 'Take 3 slow sips of cool water.' },
  ];

  return (
    <AppShell>
      <PageHeading
        eyebrow="Reset Room"
        title="Calm & Grounding Center"
        description="Interactive physiological resets to regulate stress, drop cortisol, and clear brain fog."
      />

      {completedFeedback && (
        <Card className="mb-6 border-[hsl(var(--accent))] bg-[hsl(var(--accent)/.15)] p-5">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="text-[hsl(var(--accent))]" size={24} />
            <div>
              <h4 className="font-semibold text-[hsl(var(--accent-foreground))]">Reset Logged (+10 XP)</h4>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">{completedFeedback}</p>
            </div>
            <Button variant="outline" className="ml-auto text-xs" onClick={() => setCompletedFeedback(null)}>
              Dismiss
            </Button>
          </div>
        </Card>
      )}

      {/* ACTIVE INTERACTIVE EXPERIENCE MODAL */}
      {activeActivity && (
        <Card className="mb-8 border-[hsl(var(--ring))] bg-[hsl(var(--card))] p-6 md:p-8 shadow-md">
          <div className="mb-6 flex items-center justify-between border-b border-[hsl(var(--border))] pb-4">
            <div>
              <p className="font-mono-app text-xs uppercase tracking-widest text-[hsl(var(--ring))]">Live Guided Session</p>
              <h3 className="font-display text-3xl">{activeActivity.title}</h3>
            </div>
            <button
              onClick={() => setActiveActivity(null)}
              className="rounded-xl border border-[hsl(var(--border))] p-2 hover:bg-[hsl(var(--muted))]"
            >
              <X size={18} />
            </button>
          </div>

          {/* 1. Box Breathing Visualizer */}
          {activeActivity.kind === 'breathing' && (
            <div className="text-center py-6">
              <div className="relative mx-auto grid h-48 w-48 place-items-center rounded-full border-4 border-[hsl(var(--accent)/.3)] bg-[hsl(var(--secondary)/.4)] transition-all duration-1000">
                <div
                  className="absolute inset-4 rounded-full bg-[hsl(var(--accent)/.2)] transition-transform duration-1000"
                  style={{
                    transform: boxPhase === 'Inhale' || boxPhase === 'Hold' ? 'scale(1.15)' : 'scale(0.85)',
                  }}
                />
                <div className="relative z-10">
                  <p className="font-display text-2xl font-bold">{boxPhase}</p>
                  <p className="font-mono-app text-5xl font-bold text-[hsl(var(--ring))]">{boxCountdown}</p>
                </div>
              </div>
              <p className="mt-6 text-sm text-[hsl(var(--muted-foreground))]">
                Completed Cycles: <b className="text-[hsl(var(--foreground))]">{boxCycles}</b> (Aim for 4 cycles)
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Button onClick={() => void finishActivity(activeActivity.id, 'Box breathing complete! Your nervous system has settled.')}>
                  Complete Exercise (+10 XP)
                </Button>
                <Button variant="outline" onClick={() => setActiveActivity(null)}>
                  Exit
                </Button>
              </div>
            </div>
          )}

          {/* 2. Desk Reset Checklist */}
          {activeActivity.kind === 'movement' && (
            <div className="space-y-4">
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                Check off each physical reset step as you perform it:
              </p>
              <div className="space-y-2">
                {deskSteps.map((step, idx) => (
                  <label
                    key={idx}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                      deskStepChecks[idx]
                        ? 'border-[hsl(var(--ring))] bg-[hsl(var(--secondary)/.4)]'
                        : 'border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={deskStepChecks[idx]}
                      onChange={e => {
                        const next = [...deskStepChecks];
                        next[idx] = e.target.checked;
                        setDeskStepChecks(next);
                      }}
                      className="mt-1 h-4 w-4 rounded accent-[hsl(var(--accent))]"
                    />
                    <div>
                      <p className={`text-sm font-semibold ${deskStepChecks[idx] ? 'line-through opacity-70' : ''}`}>{step.title}</p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">{step.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              <div className="mt-6 flex gap-3">
                <Button
                  onClick={() => void finishActivity(activeActivity.id, 'Desk reset complete! Posture, vision, and joints refreshed.')}
                  disabled={!deskStepChecks.some(Boolean)}
                >
                  Save Completion (+10 XP)
                </Button>
                <Button variant="outline" onClick={() => setActiveActivity(null)}>
                  Exit
                </Button>
              </div>
            </div>
          )}

          {/* 3. Reflection / Name The Next Step */}
          {activeActivity.kind === 'reflection' && (
            <div className="space-y-4">
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                Untangle brain clutter by reducing an overwhelming task into its absolute smallest 2-minute starter action.
              </p>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                  1. What feels heavy or overwhelming right now?
                </label>
                <input
                  value={reflectionHeavy}
                  onChange={e => setReflectionHeavy(e.target.value)}
                  placeholder="e.g. Physics Chapter 4, 30-page assignment, study backlog"
                  className="mt-2 w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                  2. What is the single smallest 2-minute physical action you can take?
                </label>
                <input
                  value={reflectionAction}
                  onChange={e => setReflectionAction(e.target.value)}
                  placeholder="e.g. Open Google Doc, write the title, read 1 example problem"
                  className="mt-2 w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3 text-sm"
                />
              </div>
              <div className="mt-6 flex gap-3">
                <Button
                  onClick={() => void finishActivity(activeActivity.id, `Unblocked! Your next clear move is: "${reflectionAction || 'Take the first 2-minute step'}"`)}
                  disabled={!reflectionHeavy.trim() && !reflectionAction.trim()}
                >
                  Commit & Earn (+10 XP)
                </Button>
                <Button variant="outline" onClick={() => setActiveActivity(null)}>
                  Exit
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* ACTIVITIES CARDS GRID */}
      <div className="grid gap-5 md:grid-cols-3">
        {wellness.map((item: any) => (
          <Card key={item.id} className="flex flex-col justify-between p-6">
            <div>
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[hsl(var(--secondary))] text-[hsl(var(--foreground))]">
                <Wind size={20} />
              </span>
              <h3 className="mt-4 font-display text-2xl">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[hsl(var(--muted-foreground))]">{item.description}</p>
            </div>
            <div className="mt-6 border-t border-[hsl(var(--border))] pt-4 flex items-center justify-between">
              <span className="font-mono-app text-xs font-semibold text-[hsl(var(--ring))]">{item.durationMinutes} min</span>
              <Button onClick={() => { setActiveActivity(item); setCompletedFeedback(null); }}>
                Start activity <ArrowRight size={14} />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}

function Scenarios() {
  const { scenarios, request, refresh, progress } = useData();
  const [scenarioList, setScenarioList] = useState<any[]>(() => scenarios?.slice(0, 5) || []);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [loadingSet, setLoadingSet] = useState(false);
  const [setCompleted, setSetCompleted] = useState(false);
  const [userAnswers, setUserAnswers] = useState<Record<number, { choice: string; feedback: string; xp: number }>>({});

  // Only initialize from context if scenarioList is empty to keep active session stable
  useEffect(() => {
    if (scenarios?.length && scenarioList.length === 0) {
      setScenarioList(scenarios.slice(0, 5));
    }
  }, [scenarios, scenarioList.length]);

  const scenario = scenarioList[currentIndex] || scenarioList[0];
  const currentAnswer = userAnswers[currentIndex];
  const selectedChoice = currentAnswer?.choice || null;
  const feedback = currentAnswer?.feedback || null;
  const xpEarned = currentAnswer?.xp || null;

  const fetchFreshSet = async () => {
    setLoadingSet(true);
    try {
      let freshSet: any[] = [];
      try {
        const res = await request<any[]>('/api/scenarios/set');
        if (Array.isArray(res) && res.length > 0) {
          freshSet = res;
        }
      } catch (err) {
        console.warn("Could not fetch /api/scenarios/set, trying bootstrap fallback", err);
      }

      if (!freshSet.length) {
        const boot = await request<any>('/api/bootstrap');
        if (boot?.scenarios?.length) {
          freshSet = boot.scenarios.slice(0, 5);
        }
      }

      if (freshSet.length > 0) {
        setScenarioList(freshSet);
      }
    } catch (err) {
      console.warn("Failed to fetch fresh set of scenarios", err);
    } finally {
      setCurrentIndex(0);
      setUserAnswers({});
      setSetCompleted(false);
      setLoadingSet(false);
    }
  };

  const handleChoice = async (choice: string) => {
    if (submitting || !scenario || userAnswers[currentIndex]) return;
    setSubmitting(true);
    try {
      const result = await request<any>('/api/scenario-completions', {
        method: 'POST',
        body: JSON.stringify({ scenarioId: scenario.id, choice }),
      });
      const fb = result?.feedback || "You noticed the pressure and made an intentional choice to protect your focus.";
      const xp = result?.xpEarned || 15;
      setUserAnswers(prev => ({ ...prev, [currentIndex]: { choice, feedback: fb, xp } }));
      void refresh();
    } catch (err) {
      console.warn("Scenario completion network issue, applying client recovery:", err);
      const fallbackFb = "You recognized the pressure trap and selected an intentional coping strategy to preserve your cognitive stamina.";
      setUserAnswers(prev => ({ ...prev, [currentIndex]: { choice, feedback: fallbackFb, xp: 15 } }));
    } finally {
      setSubmitting(false);
    }
  };

  const nextScenario = () => {
    if (currentIndex + 1 < scenarioList.length) {
      setCurrentIndex(i => i + 1);
    } else {
      setSetCompleted(true);
    }
  };

  if (!scenario && !loadingSet) {
    return (
      <AppShell>
        <Card className="p-8 text-center space-y-4">
          <p className="font-display text-2xl">Loading pressure scenarios…</p>
          <Button onClick={() => void fetchFreshSet()}>Load 5 Questions</Button>
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHeading
        eyebrow="Adaptive Pressure Practice"
        title="Micro Decisions Under Stress"
        description="5 scenarios per session drawn from a 50-question bank. Each login serves a new set of non-repeating questions."
        action={
          <Button
            variant="outline"
            onClick={() => void fetchFreshSet()}
            disabled={loadingSet}
            className="flex items-center gap-2 border-[hsl(var(--accent)/.4)] bg-[hsl(var(--accent)/.1)] hover:bg-[hsl(var(--accent)/.2)] cursor-pointer"
          >
            <Sparkles size={16} className="text-[hsl(var(--accent))]" />
            {loadingSet ? 'Loading New Set…' : '🔄 Load Fresh Set of 5'}
          </Button>
        }
      />

      <div className="mx-auto max-w-3xl space-y-5">
        {/* Set progress indicator */}
        <div className="flex items-center justify-between text-xs font-semibold text-[hsl(var(--muted-foreground))]">
          <div className="flex items-center gap-2.5">
            <span className="rounded-full bg-[hsl(var(--secondary))] px-3 py-1 text-[11px] font-bold text-[hsl(var(--foreground))]">
              Session Set: Question {Math.min(currentIndex + 1, scenarioList.length)} of {scenarioList.length || 5}
            </span>
            <div className="flex gap-1">
              {scenarioList.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all ${
                    idx === currentIndex
                      ? 'w-6 bg-[hsl(var(--accent))]'
                      : userAnswers[idx]
                      ? 'w-2 bg-emerald-500'
                      : 'w-2 bg-[hsl(var(--muted))]'
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (currentIndex > 0) {
                  setCurrentIndex(i => i - 1);
                  setSetCompleted(false);
                }
              }}
              disabled={currentIndex === 0}
              className="rounded-lg border border-[hsl(var(--border))] px-2.5 py-1 hover:bg-[hsl(var(--muted))] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              title="Previous Question"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={() => nextScenario()}
              disabled={loadingSet}
              className="flex items-center gap-1 rounded-lg border border-[hsl(var(--border))] px-2.5 py-1 hover:bg-[hsl(var(--muted))] cursor-pointer font-medium"
              title="Next Question"
            >
              <span>{currentIndex + 1 === scenarioList.length ? 'Finish Set' : 'Next'}</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Set Completed Banner */}
        {setCompleted ? (
          <Card className="p-8 text-center space-y-5 border-emerald-500/40 bg-emerald-500/10">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
              <Sparkles size={32} />
            </div>
            <div>
              <h2 className="font-display text-3xl">Set of 5 Completed!</h2>
              <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
                You've answered all 5 scenarios in this session set. You have completed {progress.scenariosCompleted} total scenarios from the 50-question bank!
              </p>
            </div>
            <div className="pt-2 flex justify-center gap-3">
              <Button onClick={() => void fetchFreshSet()} disabled={loadingSet}>
                {loadingSet ? 'Loading Next Set…' : '🎯 Start Next Set of 5 Questions'}
              </Button>
            </div>
          </Card>
        ) : scenario && (
          <Card className="p-6 md:p-8 relative overflow-hidden">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex rounded-full bg-[hsl(var(--secondary))] px-3 py-1 text-xs font-semibold text-[hsl(var(--foreground))]">
                {scenario.title}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                ⚡ Question {currentIndex + 1} of 5
              </span>
              <span className="ml-auto font-mono text-xs font-bold text-[hsl(var(--ring))]">
                +{scenario.xpReward || 15} XP
              </span>
            </div>

            <h2 className="font-display text-2xl leading-relaxed md:text-3xl text-[hsl(var(--foreground))]">
              {scenario.situation}
            </h2>

            <div className="mt-8 space-y-3">
              {(scenario.choices as string[]).map((choice, i) => (
                <button
                  key={choice}
                  onClick={() => void handleChoice(choice)}
                  disabled={submitting || !!currentAnswer}
                  className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left text-sm transition cursor-pointer ${
                    selectedChoice === choice
                      ? 'border-[hsl(var(--ring))] bg-[hsl(var(--secondary)/.6)] font-semibold'
                      : 'border-[hsl(var(--border))] bg-[hsl(var(--card))] hover:border-[hsl(var(--ring))] hover:bg-[hsl(var(--muted))]'
                  }`}
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[hsl(var(--muted))] font-mono-app text-xs font-bold">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="flex-1 leading-relaxed">{choice}</span>
                  <ChevronRight className="ml-auto text-[hsl(var(--muted-foreground))]" size={16} />
                </button>
              ))}
            </div>

            {feedback && (
              <div className="mt-6 rounded-2xl bg-[hsl(var(--primary))] p-6 text-[hsl(var(--primary-foreground))] shadow-md animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="inline-flex items-center gap-2 font-mono-app text-xs uppercase tracking-wider text-[hsl(var(--accent))]">
                    <Sparkles size={16} /> Cognitive Science Insight (+{xpEarned || 15} XP)
                  </span>
                  <Button
                    className="bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] text-xs py-1.5 px-3 cursor-pointer"
                    onClick={() => nextScenario()}
                  >
                    {currentIndex + 1 === scenarioList.length ? 'Finish Set (5/5) 🎉' : 'Next Question (→)'}
                  </Button>
                </div>
                <p className="mt-3 text-sm leading-relaxed opacity-95">{feedback}</p>
              </div>
            )}
          </Card>
        )}
      </div>
    </AppShell>
  );
}

function Progress() { const { progress, achievements } = useData(); const level = Math.floor(progress.totalXp / 100) + 1; const intoLevel = progress.totalXp % 100; return <AppShell><PageHeading eyebrow="Your evidence" title="Progress" description="A record of showing up, not a ranking against other students."/><div className="grid gap-5 md:grid-cols-3"><Card className="bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"><p className="font-mono-app text-xs uppercase opacity-60">Level</p><p className="mt-3 font-display text-6xl">{level}</p><ProgressBar value={intoLevel}/><p className="mt-2 text-xs opacity-60">{intoLevel}/100 XP to next level</p></Card><Card><Flame/><p className="mt-4 font-display text-5xl">{progress.currentStreak}</p><p className="text-sm text-[hsl(var(--muted-foreground))]">day streak</p></Card><Card><TimerReset/><p className="mt-4 font-display text-5xl">{progress.studyMinutes}</p><p className="text-sm text-[hsl(var(--muted-foreground))]">focus minutes</p></Card></div><div className="mt-5 grid gap-5 lg:grid-cols-2"><Card><h2 className="font-display text-3xl">Activity</h2><div className="mt-5 space-y-3 text-sm"><div className="flex justify-between"><span>Tasks completed</span><b>{progress.tasksCompleted}</b></div><div className="flex justify-between"><span>Wellness resets</span><b>{progress.wellnessCompleted}</b></div><div className="flex justify-between"><span>Pressure scenarios</span><b>{progress.scenariosCompleted}</b></div></div></Card><Card><h2 className="font-display text-3xl">Achievements</h2>{achievements.length ? <div className="mt-5 space-y-3">{achievements.map((a: any) => <div key={a.id} className="flex gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[hsl(var(--accent)/.25)]"><Award size={16}/></span><div><p className="font-semibold">{a.title}</p><p className="text-xs text-[hsl(var(--muted-foreground))]">{a.description}</p></div></div>)}</div> : <p className="mt-4 text-sm text-[hsl(var(--muted-foreground))]">Your first achievement will appear after meaningful activity.</p>}</Card></div></AppShell>; }

function Profile() {
  const { user, preferences, request, refresh } = useData();
  const [name, setName] = useState(user.preferredName || '');
  const [study, setStudy] = useState(preferences.studyDuration);
  const [breakType, setBreakType] = useState(preferences.breakType);
  const [musicPref, setMusicPref] = useState(preferences.musicPreference || 'ambient');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await request('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({ preferredName: name.trim() }),
      });
      await request('/api/preferences', {
        method: 'PATCH',
        body: JSON.stringify({
          studyDuration: study,
          breakType,
          musicPreference: musicPref,
          aiPersonalization: preferences.aiPersonalization,
          notifications: preferences.notifications,
          theme: preferences.theme,
        }),
      });
      await refresh();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <PageHeading
        eyebrow="Your adaptive profile"
        title={name ? `${name}'s Profile` : 'Your Profile'}
        description="Only the information you choose is used to personalize your space."
      />
      <Card className="max-w-2xl space-y-5">
        <div>
          <label className="block text-sm font-semibold">Preferred Name</label>
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Alex"
            className="mt-2 w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold">
            Default Study Session Duration <span className="font-mono-app text-[hsl(var(--ring))] font-bold">{study} min</span>
          </label>
          <input
            type="range"
            min="10"
            max="90"
            step="5"
            value={study}
            onChange={e => setStudy(Number(e.target.value))}
            className="mt-3 w-full accent-[hsl(var(--accent))]"
          />
          <div className="mt-1 flex justify-between text-[11px] text-[hsl(var(--muted-foreground))]">
            <span>10 min (Micro-sprints)</span>
            <span>25 min (Pomodoro)</span>
            <span>90 min (Deep Work)</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold">Preferred Break Style</label>
          <select
            value={breakType}
            onChange={e => setBreakType(e.target.value)}
            className="mt-2 w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3 text-sm"
          >
            <option value="choice">Always let me choose (Recommended)</option>
            <option value="music">Music Escape</option>
            <option value="wellness">Wellness & Grounding</option>
            <option value="movement">Movement & Stretch</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold">Preferred Audio Mood</label>
          <select
            value={musicPref}
            onChange={e => setMusicPref(e.target.value)}
            className="mt-2 w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3 text-sm"
          >
            <option value="ambient">Ambient & Lofi (Calm focus)</option>
            <option value="classical">Classical & Instrumental</option>
            <option value="binaural">Binaural Beats & Alpha Waves</option>
            <option value="nature">Nature & Rain Sounds</option>
          </select>
        </div>

        <div className="pt-3 flex items-center gap-3">
          <Button onClick={() => void save()} disabled={saving || !name.trim()}>
            {saving ? 'Saving…' : 'Save Preferences'}
          </Button>
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 size={15} /> Preferences saved!
            </span>
          )}
        </div>
      </Card>
    </AppShell>
  );
}

function Settings() {
  const { preferences, memory, request, refresh } = useData();
  const [ai, setAi] = useState(preferences.aiPersonalization);
  const [dark, setDark] = useState(preferences.theme === 'dark');
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setSavedFeedback(msg);
    setTimeout(() => setSavedFeedback(null), 3000);
  };

  const handleToggleDark = async (isDark: boolean) => {
    setDark(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    await request('/api/preferences', {
      method: 'PATCH',
      body: JSON.stringify({ ...preferences, theme: isDark ? 'dark' : 'light' }),
    });
    await refresh();
    showFeedback(isDark ? 'Dark evening mode activated' : 'Daylight mode activated');
  };

  const saveAiSettings = async () => {
    await request('/api/preferences', {
      method: 'PATCH',
      body: JSON.stringify({ ...preferences, aiPersonalization: ai }),
    });
    await refresh();
    showFeedback('AI personalization settings updated');
  };

  const clearMemory = async () => {
    await request('/api/memory', { method: 'DELETE' });
    await refresh();
    showFeedback('Persistent AI memories deleted');
  };

  const clearChat = async () => {
    await request('/api/conversations', { method: 'DELETE' });
    showFeedback('EmoAI conversation history cleared');
  };

  return (
    <AppShell>
      <PageHeading
        eyebrow="Privacy first"
        title="Settings & Privacy"
        description="Session context, memory retention, and theme preferences. You are in complete control of your data."
      />

      {savedFeedback && (
        <div className="mb-4 max-w-3xl rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          ✓ {savedFeedback}
        </div>
      )}

      <div className="max-w-3xl space-y-5">
        {/* Appearance Card */}
        <Card>
          <div className="flex items-center gap-2">
            <Sun size={18} />
            <h2 className="font-display text-2xl">Appearance & Theme</h2>
          </div>
          <p className="mt-2 text-xs text-[hsl(var(--muted-foreground))]">
            Switch between light and calming evening dark mode for late-night study sessions.
          </p>
          <label className="mt-4 flex items-center justify-between rounded-xl bg-[hsl(var(--muted))] p-4 text-sm cursor-pointer">
            <span className="font-medium">Evening Dark Mode</span>
            <input
              type="checkbox"
              checked={dark}
              onChange={e => void handleToggleDark(e.target.checked)}
              className="h-4 w-4 rounded accent-[hsl(var(--accent))]"
            />
          </label>
        </Card>

        {/* AI Personalization & Memory Card */}
        <Card>
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} />
            <h2 className="font-display text-2xl">AI Personalization & Memory</h2>
          </div>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
            EmoAI can use approved persistent insights (e.g. subjects causing you stress). Disabling keeps EmoAI strictly contextual to the active session.
          </p>

          <label className="mt-4 flex items-center justify-between rounded-xl bg-[hsl(var(--muted))] p-4 text-sm cursor-pointer">
            <span className="font-medium">Use AI personalization & memory</span>
            <input
              type="checkbox"
              checked={ai}
              onChange={e => setAi(e.target.checked)}
              className="h-4 w-4 rounded accent-[hsl(var(--accent))]"
            />
          </label>

          <div className="mt-5 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
              Stored Memory Items ({memory.length})
            </p>
            {memory.length ? (
              memory.map((m: any) => (
                <div key={m.id} className="flex items-center justify-between rounded-xl border border-[hsl(var(--border))] p-3 text-sm">
                  <span className="font-mono text-xs">
                    <strong>{m.key}</strong>: {m.value}
                  </span>
                  <button
                    onClick={async () => {
                      await request(`/api/memory/${m.id}`, { method: 'DELETE' });
                      await refresh();
                      showFeedback(`Deleted memory "${m.key}"`);
                    }}
                    className="p-1.5 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--destructive))] cursor-pointer rounded-lg hover:bg-[hsl(var(--muted))]"
                    title="Delete this memory"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))
            ) : (
              <p className="text-xs text-[hsl(var(--muted-foreground))] italic">No persistent memories stored.</p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-2 border-t border-[hsl(var(--border))] pt-4">
            <Button onClick={() => void saveAiSettings()}>Save AI Settings</Button>
            <Button variant="outline" onClick={() => void clearMemory()}>
              Clear Persistent Memory
            </Button>
            <Button variant="outline" onClick={() => void clearChat()}>
              Clear EmoAI Chat
            </Button>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

function GamesPage() {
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

function PeerPage() {
  const { request, refresh, user } = useData();
  return (
    <AppShell>
      <PeerCollaboration request={request} refresh={refresh} currentUser={user} />
    </AppShell>
  );
}

function NotFound() { return <div className="min-h-screen grid place-items-center"><div className="text-center"><h1 className="font-display text-5xl">Quiet room not found.</h1><Link href="/home" className="mt-5 inline-block font-semibold">Back to today</Link></div></div>; }

function ProtectedRoutes() { return <Guard><Switch><Route path="/setup" component={Setup}/><Route path="/check-in" component={CheckIn}/><Route path="/home" component={Home}/><Route path="/tasks" component={Tasks}/><Route path="/exam-mode" component={ExamMode}/><Route path="/games" component={GamesPage}/><Route path="/peer" component={PeerPage}/><Route path="/study" component={Study}/><Route path="/break" component={BreakPage}/><Route path="/recheck" component={Recheck}/><Route path="/music" component={Music}/><Route path="/emoai" component={EmoAI}/><Route path="/wellness" component={Wellness}/><Route path="/scenarios" component={Scenarios}/><Route path="/progress" component={Progress}/><Route path="/profile" component={Profile}/><Route path="/settings" component={Settings}/><Route component={NotFound}/></Switch></Guard>; }

function Router() { const { isSignedIn } = useAuth(); return <Switch><Route path="/"><>{isSignedIn ? <LinkRedirect href="/home"/> : <Landing/>}</></Route><Route path="/login">{isSignedIn ? <LinkRedirect href="/home"/> : <AuthPage mode="login"/>}</Route><Route path="/register">{isSignedIn ? <LinkRedirect href="/home"/> : <AuthPage mode="register"/>}</Route><Route><ProtectedRoutes/></Route></Switch>; }

function AppWithAuth() { return <QueryClientProvider client={queryClient}><TooltipProvider><DataProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><ErrorBoundary><Router/></ErrorBoundary></WouterRouter><Toaster/></DataProvider></TooltipProvider></QueryClientProvider>; }

function App() { if (!clerkKey) return <div className="min-h-screen grid place-items-center bg-[hsl(var(--background))] p-6"><Card className="max-w-xl text-center"><h1 className="font-display text-4xl">Authentication is not configured</h1><p className="mt-3 text-sm text-[hsl(var(--muted-foreground))]">Set VITE_CLERK_PUBLISHABLE_KEY in the frontend environment before running Stress Escape. No fake login is used.</p></Card></div>; return <ClerkProvider publishableKey={clerkKey} afterSignOutUrl="/login"><AppWithAuth/></ClerkProvider>; }

export default App;
