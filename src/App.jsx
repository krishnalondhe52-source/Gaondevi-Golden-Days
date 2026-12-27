import { useCallback, useEffect, useState } from 'react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { CinematicIntro } from './components/CinematicIntro';
import { FarewellSection } from './components/FarewellSection';
import { Footer } from './components/Footer';
import { FriendsSection } from './components/FriendsSection';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { JourneySection } from './components/JourneySection';
import { MemoryWallSection } from './components/MemoryWallSection';
import { MusicSection } from './components/MusicSection';
import { Navbar } from './components/Navbar';
import { SchoolLifeSection } from './components/SchoolLifeSection';
import { TeachersSection } from './components/TeachersSection';

const QUALITY_MODE_KEY = 'gaondevi_quality_mode_v1';
const VALID_MODES = new Set(['auto', 'low', 'normal', 'high', 'ultra']);

function detectHardwareQuality() {
  if (typeof window === 'undefined') return 'high';
  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    window.matchMedia('(prefers-reduced-transparency: reduce)').matches ||
    navigator.connection?.saveData
  ) {
    return 'low';
  }
  const mem = navigator.deviceMemory;
  const cores = navigator.hardwareConcurrency;
  if ((typeof mem === 'number' && mem <= 3) || (typeof cores === 'number' && cores <= 4)) {
    return 'low';
  }
  if ((typeof mem === 'number' && mem <= 6) || (typeof cores === 'number' && cores <= 6)) {
    return 'normal';
  }
  return 'high';
}

export function App() {
  const [toast, setToast] = useState(null);
  const [mode, setMode] = useState(() => {
    try {
      const saved = localStorage.getItem(QUALITY_MODE_KEY);
      return saved && VALID_MODES.has(saved) ? saved : 'auto';
    } catch {
      return 'auto';
    }
  });
  const [autoQuality, setAutoQuality] = useState(() => detectHardwareQuality());

  const resolvedQuality = mode === 'auto' ? autoQuality : mode;

  useEffect(() => {
    document.documentElement.dataset.quality = resolvedQuality;
  }, [resolvedQuality]);

  useEffect(() => {
    try {
      localStorage.setItem(QUALITY_MODE_KEY, mode);
    } catch {
      // ignore storage errors
    }
  }, [mode]);

  // Runtime FPS check when in Auto mode: automatically steps down if device lags
  useEffect(() => {
    if (mode !== 'auto' || autoQuality === 'low') return;
    let frames = 0;
    let start = performance.now();
    let rafId = 0;
    let stopped = false;

    const sample = (now) => {
      if (stopped) return;
      frames += 1;
      const elapsed = now - start;
      if (elapsed >= 1500) {
        const fps = (frames * 1000) / elapsed;
        if (fps < 32) {
          setAutoQuality('low');
          return;
        }
        if (fps < 48 && autoQuality !== 'normal') {
          setAutoQuality('normal');
        }
        return;
      }
      rafId = requestAnimationFrame(sample);
    };

    const timer = window.setTimeout(() => {
      rafId = requestAnimationFrame(sample);
    }, 1200);

    return () => {
      stopped = true;
      window.clearTimeout(timer);
      cancelAnimationFrame(rafId);
    };
  }, [mode, autoQuality]);

  const notify = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToast({ id, message, type });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3200);
  }, []);

  const handleSelectMode = useCallback(
    (nextMode) => {
      if (!VALID_MODES.has(nextMode)) return;
      setMode(nextMode);
      const labels = {
        auto: `Auto Mode (${autoQuality.toUpperCase()})`,
        low: 'Low Mode — fastest speed for low-end devices',
        normal: 'Normal Mode — balanced glass & performance',
        high: 'High Mode — full Liquid Glass',
        ultra: 'Ultra Mode — maximum refraction & 60fps particles',
      };
      notify(labels[nextMode]);
    },
    [autoQuality, notify]
  );

  return (
    <>
      <CinematicIntro />
      <AmbientBackdrop quality={resolvedQuality} />
      <Navbar
        mode={mode}
        resolvedQuality={resolvedQuality}
        onSelectMode={handleSelectMode}
      />

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className={`glass-strong fixed left-1/2 top-5 z-[70] -translate-x-1/2 rounded-full px-5 py-2.5 text-center text-sm font-medium shadow-2xl transition-all ${
            toast.type === 'error'
              ? 'border-red-400/50 text-red-200'
              : 'border-white/45 text-foreground'
          }`}
        >
          {toast.message}
        </div>
      ) : null}

      <main className="relative z-10">
        <HeroSection />
        <MusicSection />
        <GallerySection onNotify={notify} />
        <FriendsSection />
        <TeachersSection />
        <SchoolLifeSection />
        <MemoryWallSection onNotify={notify} />
        <JourneySection />
        <FarewellSection />
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
    </>
  );
}

export default App;
