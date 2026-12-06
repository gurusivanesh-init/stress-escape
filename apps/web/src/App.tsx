import { useEffect, type ReactNode } from 'react';
import { ClerkProvider, RedirectToSignIn, useAuth } from '@clerk/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Switch, Router as WouterRouter, useLocation } from 'wouter';
import { ErrorBoundary } from '@/components/error-boundary';
import { Card } from '@/components/ui/Card';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { DataProvider, useData } from '@/context/DataContext';
import { AuthPage } from '@/pages/AuthPage';
import { BreakPage } from '@/pages/BreakPage';
import { CheckInPage } from '@/pages/CheckInPage';
import { DailySparksPage } from '@/pages/daily-sparks';
import { EmoAIPage } from '@/pages/EmoAIPage';
import { ExamModePage } from '@/pages/ExamModePage';
import { GamesPage } from '@/pages/games';
import { HomePage } from '@/pages/HomePage';
import { LandingPage } from '@/pages/LandingPage';
import { MusicPage } from '@/pages/MusicPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { PeerPage } from '@/pages/peer-collab';
import { ProfilePage } from '@/pages/ProfilePage';
import { ProgressPage } from '@/pages/ProgressPage';
import { RecheckPage } from '@/pages/RecheckPage';
import { ScenariosPage } from '@/pages/ScenariosPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { SetupPage } from '@/pages/SetupPage';
import { StudyPage } from '@/pages/StudyPage';
import { TasksPage } from '@/pages/TasksPage';
import { WellnessPage } from '@/pages/WellnessPage';
import './index.css';

const queryClient = new QueryClient();
const clerkKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined;

function LinkRedirect({ href }: { href: string }) {
  const [, setLocation] = useLocation();
  useEffect(() => {
    setLocation(href);
  }, [href]);
  return null;
}

function Guard({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();
  const { loading, user } = useData();
  const [location] = useLocation();

  if (!isLoaded || (loading && !user.clerkId)) {
    return (
      <div className="min-h-screen grid place-items-center bg-[hsl(var(--background))]">
        <div className="text-center">
          <div className="mx-auto h-11 w-11 animate-spin rounded-full border-3 border-emerald-500/30 border-t-emerald-600" />
          <p className="mt-4 font-mono-app text-sm text-[hsl(var(--muted-foreground))]">Opening your space…</p>
        </div>
      </div>
    );
  }
  if (!isSignedIn) return <RedirectToSignIn redirectUrl="/login" />;
  if (!user.preferredName && location !== '/setup') return <LinkRedirect href="/setup" />;
  return <>{children}</>;
}

function ProtectedRoutes() {
  return (
    <Guard>
      <Switch>
        <Route path="/setup" component={SetupPage} />
        <Route path="/check-in" component={CheckInPage} />
        <Route path="/home" component={HomePage} />
        <Route path="/tasks" component={TasksPage} />
        <Route path="/exam-mode" component={ExamModePage} />
        <Route path="/games" component={GamesPage} />
        <Route path="/peer" component={PeerPage} />
        <Route path="/study" component={StudyPage} />
        <Route path="/break" component={BreakPage} />
        <Route path="/recheck" component={RecheckPage} />
        <Route path="/music" component={MusicPage} />
        <Route path="/emoai" component={EmoAIPage} />
        <Route path="/wellness" component={WellnessPage} />
        <Route path="/scenarios" component={ScenariosPage} />
        <Route path="/sparks" component={DailySparksPage} />
        <Route path="/progress" component={ProgressPage} />
        <Route path="/profile" component={ProfilePage} />
        <Route path="/settings" component={SettingsPage} />
        <Route component={NotFoundPage} />
      </Switch>
    </Guard>
  );
}

function RootRoute() {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) {
    return (
      <div className="min-h-screen grid place-items-center bg-[hsl(var(--background))]">
        <div className="mx-auto h-11 w-11 animate-spin rounded-full border-3 border-emerald-500/30 border-t-emerald-600" />
      </div>
    );
  }

  if (isSignedIn) return <LinkRedirect href="/home" />;

  const searchParams = new URLSearchParams(window.location.search);
  if (searchParams.get('logged_out') === 'true') return <LandingPage />;

  const hasVisited = localStorage.getItem('stress_escape_has_visited');
  if (!hasVisited) return <LandingPage />;

  return <LinkRedirect href="/login" />;
}

function Router() {
  const { isSignedIn } = useAuth();
  return (
    <Switch>
      <Route path="/" component={RootRoute} />
      <Route path="/landing" component={LandingPage} />
      <Route path="/login">{isSignedIn ? <LinkRedirect href="/home" /> : <AuthPage mode="login" />}</Route>
      <Route path="/register">{isSignedIn ? <LinkRedirect href="/home" /> : <AuthPage mode="register" />}</Route>
      <Route>
        <ProtectedRoutes />
      </Route>
    </Switch>
  );
}

function AppWithAuth() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <DataProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <ErrorBoundary>
              <Router />
            </ErrorBoundary>
          </WouterRouter>
          <Toaster />
        </DataProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default function App() {
  if (!clerkKey) {
    return (
      <div className="min-h-screen grid place-items-center bg-[hsl(var(--background))] p-6">
        <Card className="max-w-xl text-center">
          <h1 className="font-display text-4xl">Authentication is not configured</h1>
          <p className="mt-3 text-sm text-[hsl(var(--muted-foreground))]">
            Set VITE_CLERK_PUBLISHABLE_KEY in the frontend environment before running Stress Escape. No fake login is used.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <ClerkProvider publishableKey={clerkKey} afterSignOutUrl="/?logged_out=true">
      <AppWithAuth />
    </ClerkProvider>
  );
}
