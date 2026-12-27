import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PLAYLIST } from '../data/memories';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function MusicSection() {
  const audioRef = useRef(null);
  const shouldAutoPlayOnTrackChangeRef = useRef(false);
  const initializedStartRef = useRef(false);

  const [trackIdx, setTrackIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [loop, setLoop] = useState(false);

  const currentTrack = PLAYLIST[trackIdx] ?? PLAYLIST[0];
  const hasSrc = Boolean(currentTrack?.src);
  const startAt = currentTrack?.startAt ?? 0;

  const eqBars = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        height: 28 + ((i * 23) % 68),
        duration: 0.65 + ((i * 7) % 11) * 0.07,
        delay: -((i * 0.13) % 1.4),
      })),
    []
  );

  useEffect(() => {
    initializedStartRef.current = false;
    setCurrentTime(startAt);
  }, [trackIdx, startAt]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = volume;
      audio.muted = muted;
    }
  }, [volume, muted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (Number.isFinite(audio.duration)) {
      setDuration(audio.duration);
    }
  }, [trackIdx]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !shouldAutoPlayOnTrackChangeRef.current) return;
    shouldAutoPlayOnTrackChangeRef.current = false;
    initializedStartRef.current = true;
    audio.currentTime = startAt;
    audio.play().catch(() => setPlaying(false));
  }, [trackIdx, startAt]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !hasSrc) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    if (!initializedStartRef.current) {
      initializedStartRef.current = true;
      audio.currentTime = startAt;
    }
    audio.play().catch(() => setPlaying(false));
  };

  const restartTrack = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = startAt;
    setCurrentTime(startAt);
  };

  const stepTrack = (delta) => {
    const audio = audioRef.current;
    if (!audio || !hasSrc) return;
    if (PLAYLIST.length < 2 || (delta === -1 && audio.currentTime > 3)) {
      restartTrack();
      return;
    }
    shouldAutoPlayOnTrackChangeRef.current = !audio.paused;
    setTrackIdx((idx) => (idx + delta + PLAYLIST.length) % PLAYLIST.length);
  };

  const selectTrack = (idx) => {
    if (!audioRef.current || !PLAYLIST[idx]?.src) return;
    if (idx === trackIdx) {
      togglePlay();
      return;
    }
    shouldAutoPlayOnTrackChangeRef.current = true;
    setTrackIdx(idx);
  };

  const progressMax = duration || 1;
  const progressValue = Math.min(currentTime, duration || 0);
  const progressPct = Math.min(100, Math.max(0, (progressValue / progressMax) * 100));

  return (
    <section id="music" className="scroll-mt-28 px-4 py-20 md:py-28">
      <SectionHeader
        eyebrow="The soundtrack"
        title="Press Play"
        subtitle="Let the song carry you back."
      />

      <Reveal className="mx-auto max-w-4xl">
        <div className="glass glass-sheen rounded-[2.25rem] p-5 md:p-9">
          <audio
            ref={audioRef}
            src={currentTrack?.src}
            preload="auto"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => {
              const audio = audioRef.current;
              if (loop && audio) {
                audio.currentTime = startAt;
                audio.play().catch(() => setPlaying(false));
              } else if (PLAYLIST.length > 1) {
                shouldAutoPlayOnTrackChangeRef.current = true;
                setTrackIdx((idx) => (idx + 1) % PLAYLIST.length);
              } else {
                setPlaying(false);
              }
            }}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onDurationChange={(e) => setDuration(e.currentTarget.duration)}
          />

          <div className="grid gap-7 md:grid-cols-[220px_minmax(0,1fr)] md:items-center md:gap-10">
            <div className="relative mx-auto w-44 md:w-full">
              <div
                className={`absolute -inset-4 rounded-full bg-glow/40 blur-3xl transition-opacity duration-700 ${
                  playing ? 'animate-glow-pulse opacity-100' : 'opacity-40'
                }`}
              />
              <img
                src="./images/music-cover.webp"
                alt="Cover artwork for Our School Memories"
                width={640}
                height={640}
                loading="lazy"
                className="relative aspect-square w-full rounded-[1.75rem] border border-foreground/20 object-cover shadow-2xl"
              />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
                {playing ? 'Now playing' : 'Background music'}
              </p>
              <h3 className="mt-2 font-display text-3xl font-medium text-foreground md:text-4xl">
                {currentTrack?.title}
              </h3>
              <p className="mt-1 truncate text-sm text-muted-foreground">
                {currentTrack?.artist}
              </p>

              <div aria-hidden="true" className="mt-6 flex h-14 items-end gap-[3px]">
                {eqBars.map((bar, i) => (
                  <span
                    key={i}
                    className="animate-eq flex-1 rounded-full bg-gradient-to-t from-accent to-primary"
                    style={{
                      height: `${bar.height}%`,
                      animationDuration: `${bar.duration}s`,
                      animationDelay: `${bar.delay}s`,
                      animationPlayState: playing ? 'running' : 'paused',
                    }}
                  />
                ))}
              </div>

              <div className="mt-6">
                <div className="relative flex items-center">
                  <input
                    type="range"
                    aria-label="Song progress"
                    min={0}
                    max={progressMax}
                    step={1}
                    value={progressValue}
                    disabled={!hasSrc}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (audioRef.current) {
                        audioRef.current.currentTime = val;
                        setCurrentTime(val);
                      }
                    }}
                    className="h-2 w-full cursor-pointer appearance-none rounded-full bg-foreground/15 accent-primary"
                    style={{
                      background: `linear-gradient(to right, var(--primary) ${progressPct}%, rgba(255,255,255,0.14) ${progressPct}%)`,
                    }}
                  />
                </div>
                <div className="mt-2 flex justify-between text-xs tabular-nums text-muted-foreground">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    aria-label="Previous"
                    disabled={!hasSrc}
                    onClick={() => stepTrack(-1)}
                    className="btn-glass size-12 shrink-0 p-0"
                  >
                    <SkipBack className="size-5" />
                  </button>

                  <button
                    type="button"
                    aria-label={playing ? 'Pause' : 'Play'}
                    disabled={!hasSrc}
                    onClick={togglePlay}
                    className="btn-glow size-14 shrink-0 p-0"
                  >
                    {playing ? (
                      <Pause className="size-6" />
                    ) : (
                      <Play className="size-6 translate-x-0.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    aria-label="Next"
                    disabled={!hasSrc}
                    onClick={() => stepTrack(1)}
                    className="btn-glass size-12 shrink-0 p-0"
                  >
                    <SkipForward className="size-5" />
                  </button>

                  <button
                    type="button"
                    aria-label="Repeat current track"
                    aria-pressed={loop}
                    onClick={() => setLoop((v) => !v)}
                    className={`btn-glass size-12 shrink-0 p-0 ${
                      loop ? 'border-white/70 bg-white/20 text-white' : ''
                    }`}
                  >
                    <Repeat className="size-5" />
                  </button>
                </div>

                <div className="flex w-full items-center gap-3 sm:max-w-52">
                  <button
                    type="button"
                    aria-label={muted ? 'Unmute' : 'Mute'}
                    aria-pressed={muted}
                    disabled={!hasSrc}
                    onClick={() => setMuted((v) => !v)}
                    className="btn-glass size-12 shrink-0 p-0"
                  >
                    {muted || volume === 0 ? (
                      <VolumeX className="size-5" />
                    ) : (
                      <Volume2 className="size-5" />
                    )}
                  </button>
                  <input
                    type="range"
                    aria-label="Volume"
                    min={0}
                    max={100}
                    step={1}
                    value={muted ? 0 : Math.round(volume * 100)}
                    disabled={!hasSrc}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setVolume(val / 100);
                      setMuted(val === 0);
                    }}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-foreground/15 accent-primary"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-foreground/10 pt-6">
            <div className="flex items-baseline justify-between gap-3">
              <h4 className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
                Playlist
              </h4>
              <span className="text-xs text-muted-foreground">
                {PLAYLIST.length} {PLAYLIST.length === 1 ? 'song' : 'songs'}
              </span>
            </div>

            <ol className="mt-4 space-y-2">
              {PLAYLIST.map((track, idx) => {
                const active = idx === trackIdx;
                return (
                  <li key={track.title}>
                    <button
                      type="button"
                      aria-current={active ? 'true' : undefined}
                      aria-label={`${active && playing ? 'Pause' : 'Play'} ${track.title}`}
                      onClick={() => selectTrack(idx)}
                      className={`grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border px-4 py-3 text-left transition-all duration-300 ${
                        active
                          ? 'border-primary/60 bg-primary/15 shadow-[var(--shadow-glow)]'
                          : 'border-white/10 bg-white/[0.03] hover:border-primary/35 hover:bg-white/[0.06]'
                      }`}
                    >
                      <span
                        className={`grid size-8 place-items-center rounded-full text-xs font-semibold tabular-nums ${
                          active
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-foreground/10 text-muted-foreground'
                        }`}
                      >
                        {active && playing ? <Pause className="size-3.5" /> : idx + 1}
                      </span>

                      <span className="min-w-0">
                        <span className="block truncate font-display text-xl font-medium text-foreground">
                          {track.title}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {track.artist}
                        </span>
                      </span>

                      <span className="text-xs font-medium text-primary">
                        {active ? (playing ? 'Playing' : 'Paused') : 'Play'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
