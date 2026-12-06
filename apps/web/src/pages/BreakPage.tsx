import { useState } from 'react';
import { ArrowRight, Music2, Wind, Zap } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { AppShell } from '@/components/layout/AppShell';
import { MovementCoach } from '@/components/movement-coach';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeading } from '@/components/ui/PageHeading';
import { useData, type MusicSong } from '@/context/DataContext';

export function BreakPage() {
  const { recommendation, request, refresh, music } = useData();
  const [, setLocation] = useLocation();
  const [type, setType] = useState(recommendation?.breakType || 'music');
  const [selected, setSelected] = useState<MusicSong | null>(null);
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
      <PageHeading
        eyebrow="Break is part of the plan"
        title="Choose your reset"
        description="Music has no timer outside Exam Mode. Here it is one adaptive break option."
      />
      <div className="grid gap-5 md:grid-cols-3">
        <button
          onClick={() => setType('music')}
          className={`rounded-[26px] border p-6 text-left ${
            type === 'music' ? 'border-[hsl(var(--ring))] bg-[hsl(var(--secondary)/.4)]' : 'border-[hsl(var(--border))] bg-[hsl(var(--card))]'
          }`}
        >
          <Music2 />
          <h2 className="mt-5 font-display text-3xl">Music</h2>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">{recommendation?.breakMinutes || 10} min adaptive break</p>
        </button>
        <button
          onClick={() => setType('wellness')}
          className={`rounded-[26px] border p-6 text-left ${
            type === 'wellness' ? 'border-[hsl(var(--ring))] bg-[hsl(var(--secondary)/.4)]' : 'border-[hsl(var(--border))] bg-[hsl(var(--card))]'
          }`}
        >
          <Wind />
          <h2 className="mt-5 font-display text-3xl">Wellness</h2>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Breathing or grounding</p>
        </button>
        <button
          onClick={() => setType('movement')}
          className={`rounded-[26px] border p-6 text-left ${
            type === 'movement' ? 'border-[hsl(var(--ring))] bg-[hsl(var(--secondary)/.4)]' : 'border-[hsl(var(--border))] bg-[hsl(var(--card))]'
          }`}
        >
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
                  {music.map((song) => (
                    <button
                      key={song.id}
                      onClick={() => setSelected(song)}
                      className={`px-3 py-1.5 rounded-xl text-xs border transition ${
                        song.id === activeTrack.id
                          ? 'border-[hsl(var(--ring))] bg-[hsl(var(--secondary)/.5)] font-semibold'
                          : 'border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]'
                      }`}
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
      {type === 'movement' && <MovementCoach onComplete={() => void finish()} />}
      {type === 'wellness' && (
        <Card className="mt-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono-app text-xs uppercase tracking-wider text-[hsl(var(--ring))]">Mind & Breath Grounding</p>
              <h3 className="font-display text-2xl">Reset Room Breathing</h3>
            </div>
            <Link href="/wellness">
              <Button variant="outline" className="text-xs">
                Open Full Reset Room <ArrowRight size={14} />
              </Button>
            </Link>
          </div>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            Take 4 calm counts in through your nose, hold for 4, exhale for 4, and hold empty for 4. Head to the Reset Room for
            interactive visual guides.
          </p>
        </Card>
      )}
      <div className="mt-6 flex items-center justify-between border-t border-[hsl(var(--border))] pt-5">
        <p className="text-xs text-[hsl(var(--muted-foreground))]">Done resting? Ready for your next focus session?</p>
        <Button onClick={() => void finish()}>
          Finish break <ArrowRight size={16} />
        </Button>
      </div>
    </AppShell>
  );
}
