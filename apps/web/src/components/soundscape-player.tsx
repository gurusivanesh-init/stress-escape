import { useState, useEffect, useRef } from 'react';
import { Headphones, Volume2, VolumeX, Play, Pause, Sparkles, X, Sliders } from 'lucide-react';

export type SoundscapeType = 'rain' | 'alpha' | 'ocean' | 'embers';

interface SoundscapeTrack {
  id: SoundscapeType;
  name: string;
  emoji: string;
  description: string;
  tag: string;
}

export const SOUNDSCAPE_TRACKS: SoundscapeTrack[] = [
  {
    id: 'rain',
    name: 'Gentle Rainy Window',
    emoji: '🌧️',
    description: 'Pink-filtered rainfall noise to drown out distractions and induce focus.',
    tag: 'Focus Flow',
  },
  {
    id: 'alpha',
    name: '432Hz Alpha Wave Drone',
    emoji: '🧘',
    description: 'Binaural harmonic oscillation (10Hz difference) to promote relaxed cognitive alertness.',
    tag: 'Deep Calm',
  },
  {
    id: 'ocean',
    name: 'Rhythmic Ocean Drift',
    emoji: '🌊',
    description: 'Periodic tidal surges synchronized with 4-7-8 parasympathetic breathing.',
    tag: 'Anxiety Melt',
  },
  {
    id: 'embers',
    name: 'Warm Study Fireside',
    emoji: '🪵',
    description: 'Warm, cozy low drone with subtle crackling sparks for late evening revision.',
    tag: 'Late Night',
  },
];

class SynthesizedSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private nodes: (AudioNode | number)[] = [];
  private currentType: SoundscapeType | null = null;

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(vol: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1, vol)), this.ctx.currentTime, 0.05);
    }
  }

  stop() {
    // Clear scheduled intervals
    this.nodes.forEach(n => {
      if (typeof n === 'number') {
        clearInterval(n);
      } else {
        try {
          (n as any).stop?.();
          n.disconnect();
        } catch {}
      }
    });
    this.nodes = [];
    this.currentType = null;
  }

  play(type: SoundscapeType) {
    this.initCtx();
    this.stop();
    if (!this.ctx || !this.masterGain) return;
    this.currentType = type;

    const ctx = this.ctx;

    if (type === 'rain') {
      // Pink/Brown noise generator with lowpass filter
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(850, ctx.currentTime);

      whiteNoise.connect(filter);
      filter.connect(this.masterGain);
      whiteNoise.start();
      this.nodes.push(whiteNoise, filter);
    } else if (type === 'alpha') {
      // Binaural Drone: 432Hz & 442Hz (10Hz Alpha beat for relaxed focus)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const sub = ctx.createOscillator();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(432, ctx.currentTime);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(442, ctx.currentTime); // 10Hz beat

      sub.type = 'sine';
      sub.frequency.setValueAtTime(216, ctx.currentTime); // Harmonic octave down

      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.4, ctx.currentTime);
      sub.connect(subGain);

      const droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.2, ctx.currentTime);

      osc1.connect(droneGain);
      osc2.connect(droneGain);
      subGain.connect(droneGain);
      droneGain.connect(this.masterGain);

      osc1.start();
      osc2.start();
      sub.start();
      this.nodes.push(osc1, osc2, sub, subGain, droneGain);
    } else if (type === 'ocean') {
      // Modulated noise with slow 6-second wave cycle
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.2;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(350, ctx.currentTime);

      const waveGain = ctx.createGain();
      waveGain.gain.setValueAtTime(0.1, ctx.currentTime);

      // Periodic gentle swell
      const lfo = ctx.createOscillator();
      lfo.frequency.setValueAtTime(0.12, ctx.currentTime); // ~8 sec wave
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(0.25, ctx.currentTime);

      lfo.connect(lfoGain);
      lfoGain.connect(waveGain.gain);

      whiteNoise.connect(filter);
      filter.connect(waveGain);
      waveGain.connect(this.masterGain);

      whiteNoise.start();
      lfo.start();
      this.nodes.push(whiteNoise, filter, waveGain, lfo, lfoGain);
    } else if (type === 'embers') {
      // Warm low drone
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(110, ctx.currentTime); // A2 warm pitch

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(280, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.25, ctx.currentTime);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      this.nodes.push(osc, filter, gain);

      // Random crackle sparks
      const sparkInterval = window.setInterval(() => {
        if (!this.ctx || !this.masterGain) return;
        try {
          const spark = this.ctx.createOscillator();
          const sparkGain = this.ctx.createGain();
          spark.type = 'square';
          spark.frequency.setValueAtTime(800 + Math.random() * 1200, this.ctx.currentTime);
          sparkGain.gain.setValueAtTime(0.04, this.ctx.currentTime);
          sparkGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
          spark.connect(sparkGain);
          sparkGain.connect(this.masterGain);
          spark.start();
          spark.stop(this.ctx.currentTime + 0.04);
        } catch {}
      }, 450);

      this.nodes.push(sparkInterval);
    }
  }
}

const soundEngine = new SynthesizedSoundscape();

export function SoundscapeFloatingPlayer() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selected, setSelected] = useState<SoundscapeType>('rain');
  const [volume, setVolume] = useState(0.4);

  const togglePlay = (type: SoundscapeType = selected) => {
    if (isPlaying && selected === type) {
      soundEngine.stop();
      setIsPlaying(false);
    } else {
      setSelected(type);
      soundEngine.play(type);
      soundEngine.setVolume(volume);
      setIsPlaying(true);
    }
  };

  const handleVolumeChange = (v: number) => {
    setVolume(v);
    soundEngine.setVolume(v);
  };

  useEffect(() => {
    return () => {
      soundEngine.stop();
    };
  }, []);

  const currentTrack = SOUNDSCAPE_TRACKS.find(t => t.id === selected) || SOUNDSCAPE_TRACKS[0];

  return (
    <>
      {/* Header Pill Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`group inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
          isPlaying
            ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 shadow-xs ring-2 ring-emerald-500/20'
            : 'border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]'
        }`}
        title="Ambient Focus Soundscapes"
      >
        <Headphones size={14} className={isPlaying ? 'text-emerald-600 animate-pulse' : ''} />
        <span className="hidden sm:inline">
          {isPlaying ? `${currentTrack.emoji} ${currentTrack.name}` : 'Soundscapes'}
        </span>
        {isPlaying && (
          <span className="flex items-end gap-0.5 h-3 w-3">
            <span className="h-full w-0.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="h-2/3 w-0.5 rounded-full bg-emerald-500 animate-pulse delay-75" />
            <span className="h-4/5 w-0.5 rounded-full bg-emerald-500 animate-pulse delay-150" />
          </span>
        )}
      </button>

      {/* Floating Audio Controller Modal / Flyout */}
      {isOpen && (
        <div className="fixed top-20 right-5 z-40 w-80 rounded-3xl border border-emerald-500/30 bg-[hsl(var(--card))] p-5 shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between border-b border-[hsl(var(--border))] pb-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">🎧</span>
              <div>
                <p className="font-mono-app text-[9px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Synthesized Soundscape
                </p>
                <h4 className="font-display text-base font-bold">Focus Audio</h4>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-full p-1 text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))]"
            >
              <X size={15} />
            </button>
          </div>

          {/* Soundscapes List */}
          <div className="mt-4 space-y-2">
            {SOUNDSCAPE_TRACKS.map(track => {
              const active = isPlaying && selected === track.id;
              return (
                <button
                  key={track.id}
                  onClick={() => togglePlay(track.id)}
                  className={`w-full flex items-center justify-between rounded-2xl p-2.5 text-left transition cursor-pointer ${
                    active
                      ? 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 font-semibold shadow-xs'
                      : 'border border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-2xl">{track.emoji}</span>
                    <div className="min-w-0">
                      <p className="text-xs truncate font-medium">{track.name}</p>
                      <span className="font-mono-app text-[9px] text-[hsl(var(--muted-foreground))] uppercase">
                        {track.tag}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 pl-2">
                    {active ? (
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-emerald-500 text-white">
                        <Pause size={12} />
                      </span>
                    ) : (
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]">
                        <Play size={12} />
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Volume Slider */}
          <div className="mt-4 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--muted)/0.4)] p-3">
            <div className="flex items-center justify-between text-xs font-medium text-[hsl(var(--muted-foreground))]">
              <span className="flex items-center gap-1.5">
                {volume === 0 ? <VolumeX size={14} /> : <Volume2 size={14} />}
                Volume
              </span>
              <span className="font-mono-app text-[11px]">{Math.round(volume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={e => handleVolumeChange(Number(e.target.value))}
              className="mt-2 w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          {/* Stop / Pause All Button */}
          {isPlaying && (
            <button
              onClick={() => togglePlay(selected)}
              className="mt-3 w-full rounded-xl border border-rose-500/25 bg-rose-500/10 py-1.5 text-center font-mono-app text-xs font-bold text-rose-700 hover:bg-rose-500/20 dark:text-rose-300 transition cursor-pointer"
            >
              Mute All Ambience
            </button>
          )}
        </div>
      )}
    </>
  );
}
