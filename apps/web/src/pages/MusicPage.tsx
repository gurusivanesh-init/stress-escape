import { useState, type FormEvent } from 'react';
import { ArrowRight, Compass, Headphones, Link2, Music2, Play, Plus, Repeat, Search, Star, Trash2, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeading } from '@/components/ui/PageHeading';
import { useData, type MusicSong } from '@/context/DataContext';
import { openSpotifySmart } from '@/lib/spotify';

export function MusicPage() {
  const { music, request, refresh } = useData();
  const [current, setCurrent] = useState<MusicSong | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<
    Array<{ title: string; artist: string; audioUrl: string; durationSeconds: number; isFullLength?: boolean }>
  >([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeTab, setActiveTab] = useState<'library' | 'search' | 'spotify' | 'custom'>('library');
  const [addingUrl, setAddingUrl] = useState<string | null>(null);
  const [isLooping, setIsLooping] = useState(true);
  const [spotifySearchInput, setSpotifySearchInput] = useState('');

  const [customTitle, setCustomTitle] = useState('');
  const [customArtist, setCustomArtist] = useState('');
  const [customAudioUrl, setCustomAudioUrl] = useState('');
  const [isAddingCustom, setIsAddingCustom] = useState(false);

  const presets = [
    'Lofi Study Beats',
    'Deep Focus Piano',
    'Rain & Thunder',
    'Binaural Alpha Waves',
    'Chill Anime Lofi',
    'Classical Concentration',
  ];

  const curatedSpotifyLaunchers = [
    {
      name: 'Deep Focus',
      category: 'Study & Flow',
      uri: 'https://open.spotify.com/playlist/37i9dQZF1DWZeKCadgRdKQ',
      desc: 'Calm ambient lofi & instrumental post-rock for deep focus blocks.',
    },
    {
      name: 'Lofi Study Beats',
      category: 'Focus Lo-Fi',
      uri: 'https://open.spotify.com/playlist/37i9dQZF1DXdLEN7aqioXM',
      desc: 'Soft beats for coding, reading, and continuous problem solving.',
    },
    {
      name: 'Peaceful Piano',
      category: 'De-Stress',
      uri: 'https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO',
      desc: 'Gentle acoustic piano to soothe sympathetic nervous system spikes.',
    },
    {
      name: 'Stress Relief & Calming',
      category: 'Mental Reset',
      uri: 'https://open.spotify.com/playlist/37i9dQZF1DWXe9gFZP0gtP',
      desc: 'Low-BPM harmonic textures to relieve exam dread.',
    },
    {
      name: 'Tamil & Indian Acoustic Lofi',
      category: 'Soundtracks',
      uri: 'https://open.spotify.com/playlist/37i9dQZF1DX0XUfTFmZeZw',
      desc: 'Relaxing regional acoustic renditions and soothing soundtracks.',
    },
    {
      name: 'Binaural Alpha Waves (432Hz)',
      category: 'Brainwave Sync',
      uri: 'https://open.spotify.com/playlist/37i9dQZF1DX3Ogo9pFvBkY',
      desc: 'Nature soundscapes and frequency tones for memory consolidation.',
    },
  ];

  const runSearch = async (query: string) => {
    const term = query.trim();
    if (!term) return;
    setSearchQuery(term);
    setIsSearching(true);
    setActiveTab('search');
    try {
      const data = await request<{
        results: Array<{ title: string; artist: string; audioUrl: string; durationSeconds: number; isFullLength?: boolean }>;
      }>(`/api/music/search?q=${encodeURIComponent(term)}`);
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

      <Card className="mb-6 border-emerald-500/30 bg-emerald-500/10 p-5 text-xs text-emerald-950 dark:text-emerald-100 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white font-bold">⚡</div>
            <div>
              <p className="font-bold text-sm text-emerald-950 dark:text-emerald-100">Adaptive Break Strategy:</p>
              <p className="mt-0.5 text-xs text-emerald-900 dark:text-emerald-200 font-medium leading-relaxed">
                <strong className="font-bold text-emerald-950 dark:text-white">5–10 Min Tight Break:</strong> Don't get stuck on 1 slow track. Sample 10–20 song choruses with{' '}
                <strong className="font-bold text-emerald-950 dark:text-white">30s Dopamine Sprints</strong> to reboot energy.
                <br />
                <strong className="font-bold text-emerald-950 dark:text-white">15–30+ Min Deep Break:</strong> Jump straight into{' '}
                <strong className="font-bold text-emerald-950 dark:text-white">Spotify Deep Listening</strong> for full uninterrupted albums.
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
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
              activeTab === 'library'
                ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-xs'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            ⚡ 30s Sprint Space ({music.length})
          </button>
          <button
            onClick={() => setActiveTab('search')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
              activeTab === 'search'
                ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-xs'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Search Any Song
          </button>
          <button
            onClick={() => setActiveTab('spotify')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'spotify'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 border border-emerald-500/40 text-emerald-700 dark:text-emerald-400 hover:border-emerald-500 hover:bg-emerald-500/5'
            }`}
          >
            <span>Spotify Deep Listening 🟢</span>
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
              activeTab === 'custom'
                ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-xs'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            + Add Custom MP3
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runSearch(searchQuery);
          }}
          className="flex min-w-[280px] max-w-md items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" size={16} />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Radhimaa, Anirudh, Lofi..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-2.5 pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 font-medium shadow-2xs"
            />
          </div>
          <Button type="submit" disabled={isSearching || !searchQuery.trim()}>
            {isSearching ? '…' : 'Search'}
          </Button>
        </form>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <span className="self-center text-xs font-bold text-slate-800 dark:text-slate-200">Quick themes:</span>
        {presets.map((p) => (
          <button
            key={p}
            onClick={() => void runSearch(p)}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 font-medium transition hover:border-emerald-500/50 hover:bg-emerald-500/10 cursor-pointer shadow-2xs"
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
                  {current.artist} · {Math.floor(current.durationSeconds / 60)}:
                  {String(current.durationSeconds % 60).padStart(2, '0')}
                </p>
              </div>
            </div>
            <div className="flex flex-1 items-center gap-3 md:justify-end">
              <button
                type="button"
                onClick={() => openSpotifySmart(`${current.title} ${current.artist}`)}
                className="flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition cursor-pointer"
                title="Open full version in Spotify (Desktop App or Web)"
              >
                <span>Full Song on Spotify 🟢</span>
              </button>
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
                <button
                  type="button"
                  onClick={() => window.open('https://open.spotify.com', '_blank')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 cursor-pointer"
                >
                  Launch Spotify Web <ArrowRight size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => openSpotifySmart('spotify:')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--secondary)/.6)] px-3.5 py-2.5 text-xs font-semibold hover:bg-[hsl(var(--secondary))] transition cursor-pointer"
                >
                  Open Desktop App 🎧
                </button>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!spotifySearchInput.trim()) return;
                openSpotifySmart(spotifySearchInput.trim());
              }}
              className="mt-5 flex flex-col sm:flex-row gap-2"
            >
              <input
                value={spotifySearchInput}
                onChange={(e) => setSpotifySearchInput(e.target.value)}
                placeholder="Type any song, album, or paste any Spotify link to launch in full player..."
                className="flex-1 rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3 text-xs"
              />
              <Button type="submit" disabled={!spotifySearchInput.trim()} className="bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer">
                Open in Spotify 🟢
              </Button>
            </form>
          </Card>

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
                    <p className="mt-1.5 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">{col.desc}</p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[hsl(var(--border))] flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => openSpotifySmart(col.uri)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      <span>Play Full on Spotify</span> <ArrowRight size={13} />
                    </button>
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
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Track title (e.g. My Favorite Focus Track)"
              className="w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-2.5 text-sm"
            />
            <input
              value={customArtist}
              onChange={(e) => setCustomArtist(e.target.value)}
              placeholder="Artist or Channel (optional)"
              className="w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-2.5 text-sm"
            />
            <input
              required
              type="url"
              value={customAudioUrl}
              onChange={(e) => setCustomAudioUrl(e.target.value)}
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
            {searchResults.length > 0 && <span className="text-xs text-[hsl(var(--muted-foreground))]">{searchResults.length} tracks found</span>}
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
                    setCurrent({
                      id: 0,
                      title: track.title,
                      artist: track.artist,
                      audioUrl: track.audioUrl,
                      durationSeconds: track.durationSeconds,
                      isFavorite: false,
                    });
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
                  <p className="truncate text-xs text-[hsl(var(--muted-foreground))]">
                    {track.artist} · {Math.floor(track.durationSeconds / 60)}:{String(track.durationSeconds % 60).padStart(2, '0')}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openSpotifySmart(`${track.title} ${track.artist}`)}
                    className="flex items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition cursor-pointer"
                    title="Open full track in Spotify (Desktop App or Web)"
                  >
                    Full 🟢
                  </button>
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
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{music.length} full tracks</span>
          </div>

          {music.length === 0 ? (
            <Card className="p-8 text-center text-slate-700 dark:text-slate-300">
              <Headphones className="mx-auto mb-3 opacity-60 text-slate-600 dark:text-slate-400" size={32} />
              <p className="text-sm font-medium">Your space is empty. Switch to the Search tab or choose a theme to add tracks.</p>
            </Card>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {music.map((song) => (
                <Card key={song.id} className="flex items-center gap-3 p-4 bg-white/90 dark:bg-slate-900/90 border-slate-200/90 dark:border-slate-800 shadow-2xs">
                  <button
                    onClick={() => {
                      setCurrent(song);
                      setIsPlaying(true);
                    }}
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl cursor-pointer ${
                      current?.id === song.id ? 'bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]' : 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                    }`}
                  >
                    <Play size={16} />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{song.title}</p>
                    <p className="truncate text-xs font-medium text-slate-600 dark:text-slate-300">
                      {song.artist} · {Math.floor(song.durationSeconds / 60)}:{String(song.durationSeconds % 60).padStart(2, '0')}
                    </p>
                  </div>
                  <button
                    onClick={() => void toggleFavorite(song)}
                    className={`p-2 transition cursor-pointer ${song.isFavorite ? 'text-amber-500' : 'text-slate-400 hover:text-amber-500'}`}
                    title={song.isFavorite ? 'Unfavorite' : 'Favorite'}
                  >
                    <Star size={16} fill={song.isFavorite ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    onClick={() => void removeTrack(song.id)}
                    className="p-2 text-slate-400 hover:text-red-500 cursor-pointer"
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
