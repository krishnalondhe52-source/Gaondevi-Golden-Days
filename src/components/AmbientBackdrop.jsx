import { useEffect, useRef, useState } from 'react';

const MEMORY_BACKGROUNDS = [
  './images/bg-memory-staircase.jpg',
  './images/bg-memory-street.jpg',
  './images/memory-staircase-selfie.jpg',
  './images/memory-staircase-boys.jpg',
];

const QUALITY_CONFIG = {
  low: { crossfade: false, particles: 0, fpsInterval: 100, dprCap: 1, aurora: false },
  normal: { crossfade: false, particles: 10, fpsInterval: 45, dprCap: 1, aurora: true },
  high: { crossfade: true, particles: 28, fpsInterval: 32, dprCap: 1.5, aurora: true },
  ultra: { crossfade: true, particles: 48, fpsInterval: 16, dprCap: 2, aurora: true },
};

export function AmbientBackdrop({ quality = 'high' }) {
  const canvasRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const cfg = QUALITY_CONFIG[quality] ?? QUALITY_CONFIG.high;

  useEffect(() => {
    if (!cfg.crossfade || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActiveIdx(0);
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % MEMORY_BACKGROUNDS.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, [cfg.crossfade]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (
      cfg.particles === 0 ||
      !canvas ||
      !ctx ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const sprite = document.createElement('canvas');
    sprite.width = 64;
    sprite.height = 64;
    const sctx = sprite.getContext('2d');
    if (!sctx) return;

    const grad = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 64, 64);

    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastTick = 0;
    const isMobile = window.innerWidth < 640;
    const dpr = Math.min(window.devicePixelRatio || 1, cfg.dprCap);
    const count = isMobile ? Math.max(6, Math.round(cfg.particles * 0.6)) : cfg.particles;

    const particles = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 2.2,
      speed: 0.0005 + Math.random() * 0.0012,
      sway: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    const resize = () => {
      if (window.innerWidth === width && isMobile) return;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      if (now - lastTick < cfg.fpsInterval) return;
      lastTick = now;
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y -= p.speed;
        if (p.y < -0.05) {
          p.y = 1.05;
          p.x = Math.random();
        }
        const size = p.r * 12;
        const px = (p.x + Math.sin(now / 4000 + p.sway) * 0.012) * width;
        ctx.globalAlpha = p.alpha * (0.6 + 0.4 * Math.sin(now / 900 + p.sway));
        ctx.drawImage(sprite, px - size / 2, p.y * height - size / 2, size, size);
      }
    };

    const start = () => {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };
    const stop = () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    document.addEventListener('visibilitychange', onVisibility);
    start();

    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', resize);
    };
  }, [cfg.particles, cfg.fpsInterval, cfg.dprCap]);

  const photos = cfg.crossfade ? MEMORY_BACKGROUNDS : [MEMORY_BACKGROUNDS[0]];

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-background">
      {photos.map((src, idx) => (
        <img
          key={src}
          src={src}
          alt=""
          className={`memory-bg-photo absolute inset-0 size-full object-cover object-center transition-opacity duration-[2200ms] ease-in-out ${
            idx === activeIdx ? 'opacity-75' : 'opacity-0'
          }`}
        />
      ))}

      <div className="memory-bg-scrim absolute inset-0" />

      {cfg.aurora ? <div className="aurora absolute -inset-[10%] animate-drift" /> : null}
      {cfg.particles > 0 ? <canvas ref={canvasRef} className="absolute inset-0 size-full" /> : null}
    </div>
  );
}
