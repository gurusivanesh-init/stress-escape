import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useLocation } from 'wouter';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeading } from '@/components/ui/PageHeading';
import { useData } from '@/context/DataContext';

export function StudyPage() {
  const { recommendation, request, refresh, loadRecommendation } = useData();
  const [, setLocation] = useLocation();
  const [seconds, setSeconds] = useState((recommendation?.plannedMinutes || 25) * 60);
  const [running, setRunning] = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const planned = recommendation?.plannedMinutes || 25;

  useEffect(() => {
    if (!recommendation) void loadRecommendation();
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const start = async () => {
    const session = await request<any>('/api/study-sessions', {
      method: 'POST',
      body: JSON.stringify({
        plannedMinutes: planned,
        examId: recommendation?.exam?.id,
        topicId: recommendation?.topic?.id,
      }),
    });
    setSessionId(session.id);
    setRunning(true);
  };

  const finish = async () => {
    setRunning(false);
    const actual = Math.max(1, Math.round((planned * 60 - seconds) / 60));
    if (sessionId) {
      await request(`/api/study-sessions/${sessionId}`, {
        method: 'PATCH',
        body: JSON.stringify({ actualMinutes: actual }),
      });
    }
    await refresh();
    setLocation('/break');
  };

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  return (
    <AppShell>
      <PageHeading
        eyebrow="Focused session"
        title={recommendation?.topic?.name || 'One clear block'}
        description="You can pause. Finishing the planned session is optional; returning is the win."
      />
      <div className="mx-auto max-w-2xl">
        <Card className="text-center p-8 md:p-12">
          <div className="font-mono-app text-sm text-[hsl(var(--muted-foreground))]">
            {running ? 'FOCUSING' : 'READY'} · {planned} MINUTES
          </div>
          <div className="mt-8 font-mono-app text-7xl tracking-tight md:text-8xl">
            {mins}:{secs}
          </div>
          <p className="mt-5 text-sm text-[hsl(var(--muted-foreground))]">
            {sessionId ? 'Your session is being tracked.' : 'Starting the session creates a real study-session record.'}
          </p>
          <div className="mt-8 flex justify-center gap-3">
            {!sessionId ? (
              <Button onClick={() => void start()}>
                <Play size={16} />
                Start
              </Button>
            ) : (
              <Button variant="outline" onClick={() => setRunning((v) => !v)}>
                {running ? <Pause size={16} /> : <Play size={16} />} {running ? 'Pause' : 'Resume'}
              </Button>
            )}
            <Button variant="quiet" onClick={() => void finish()} disabled={!sessionId}>
              Finish session
            </Button>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
