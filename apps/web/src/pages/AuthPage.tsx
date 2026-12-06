import { SignIn, SignUp } from '@clerk/react';
import { Logo } from '@/components/layout/Logo';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const register = mode === 'register';
  return (
    <div className="min-h-screen grid lg:grid-cols-[.85fr_1.15fr] bg-[hsl(var(--background))]">
      <div className="hidden bg-gradient-to-br from-emerald-800 via-teal-900 to-slate-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Logo light />
        <div>
          <span className="rounded-full bg-emerald-500/20 px-3 py-1 font-mono-app text-xs font-bold uppercase tracking-wider text-emerald-300">
            A smarter, kinder companion
          </span>
          <h1 className="mt-4 max-w-lg font-display text-5xl font-bold leading-tight">
            Study smart. Relax better. Escape stress.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-300">
            Your space protects your academic goals, emotional well-being, and personal privacy. No productivity guilt, no
            forced grind.
          </p>
        </div>
        <p className="text-xs text-slate-400">Integrated platform for academic success and mental wellbeing.</p>
      </div>
      <div className="grid place-items-center p-6">
        <div className="w-full max-w-md">
          <div className="mb-7 lg:hidden">
            <Logo />
          </div>
          {register ? (
            <SignUp routing="path" path="/register" signInUrl="/login" forceRedirectUrl="/setup" />
          ) : (
            <SignIn routing="path" path="/login" signUpUrl="/register" forceRedirectUrl="/setup" />
          )}
        </div>
      </div>
    </div>
  );
}
