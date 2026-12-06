import { ArrowRight, Sparkles } from 'lucide-react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export function RecheckPage() {
  const [, setLocation] = useLocation();
  return (
    <div className="min-h-screen grid place-items-center bg-[hsl(var(--background))] p-6">
      <Card className="w-full max-w-2xl text-center p-9">
        <Sparkles className="mx-auto" />
        <h1 className="mt-5 font-display text-5xl">Ready to adapt again?</h1>
        <p className="mt-4 text-sm text-[hsl(var(--muted-foreground))]">
          A new check-in changes the next recommendation. You are not locked into the first plan.
        </p>
        <Button className="mt-7" onClick={() => setLocation('/check-in')}>
          Re-check in <ArrowRight size={16} />
        </Button>
      </Card>
    </div>
  );
}
