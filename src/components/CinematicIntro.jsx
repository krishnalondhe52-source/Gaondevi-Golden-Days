import { useCallback, useEffect, useRef, useState } from 'react';
import { SkipForward, Volume2 } from 'lucide-react';
import { SCHOOL_NAME } from '../data/memories';

export const INTRO_DONE_EVENT = 'golden-days:intro-done';

// Realistic 60fps katana/blade light-slash sequence replacing the choppy video end frames (6.6s - 10.6s)
const SLASH_PRESETS = [
  { start: 6.45, dur: 0.42, x0: -0.1, y0: 0.72, x1: 1.1, y1: 0.24, width: 4.5 },
  { start: 6.72, dur: 0.38, x0: 1.08, y0: 0.18, x1: -0.08, y1: 0.8, width: 3.6 },
  { start: 7.0, dur: 0.44, x0: 0.12, y0: -0.08, x1: 0.86, y1: 1.08, width: 5.0 },
  { start: 7.26, dur: 0.4, x0: 0.92, y0: -0.06, x1: 0.15, y1: 1.06, width: 3.8 },
  { start: 7.52, dur: 0.5, x0: -0.1, y0: 0.48, x1: 1.1, y1: 0.52, width: 6.5 },
];

export function CinematicIntro() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const doneRef = useRef(false);
  const [dismissed, setDismissed] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [needsUnmute, setNeedsUnmute] = useState(false);
  const [playing, setPlaying] = useState(false);

  const finishIntro = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setExiting(true);
    window.setTimeout(() => {
      videoRef.current?.pause();
      setDismissed(true);
      window.dispatchEvent(new Event(INTRO_DONE_EVENT));
    }, 550);
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      doneRef.current = true;
      setDismissed(true);
      window.dispatchEvent(new Event(INTRO_DONE_EVENT));
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    video.volume = 0.8;
    video.play().catch(() => {
      if (cancelled || doneRef.current) return;
      video.muted = true;
      setNeedsUnmute(true);
      video.play().catch(finishIntro);
    });

    const fallbackTimer = window.setTimeout(finishIntro, 11400);
    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
      video.pause();
    };
  }, [finishIntro]);

  // Smooth 60fps realistic blade slash + spark ember canvas synchronized to video.currentTime
  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video || dismissed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const sparks = Array.from({ length: 48 }, (_, i) => ({
      slashIdx: i % SLASH_PRESETS.length,
      t: Math.random(),
      angleOff: (Math.random() - 0.5) * 0.45,
      speed: 45 + Math.random() * 140,
      size: 1.2 + Math.random() * 2.6,
    }));

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const drawFrame = () => {
      rafId = requestAnimationFrame(drawFrame);
      const ct = video.currentTime || 0;
      ctx.clearRect(0, 0, width, height);

      // Smoothly veil the raw video's abrupt flash-cut frames after 6.4s
      if (ct >= 6.4) {
        const veilAlpha = Math.min(0.92, (ct - 6.4) / 0.55);
        ctx.fillStyle = `rgba(9, 11, 16, ${veilAlpha})`;
        ctx.fillRect(0, 0, width, height);
      }

      // Render smooth, tapered metallic-silver & crimson-edge blade arcs with glowing sparks
      for (let i = 0; i < SLASH_PRESETS.length; i++) {
        const s = SLASH_PRESETS[i];
        if (ct < s.start) continue;
        const elapsed = ct - s.start;
        const life = 1.15;
        if (elapsed > life) continue;

        const drawProg = Math.min(1, elapsed / (s.dur * 0.55));
        const fade = Math.max(0, 1 - Math.max(0, elapsed - 0.16) / (life - 0.16));
        const easeOut = 1 - Math.pow(1 - drawProg, 3);

        const sx = s.x0 * width;
        const sy = s.y0 * height;
        const ex = sx + (s.x1 * width - sx) * easeOut;
        const ey = sy + (s.y1 * height - sy) * easeOut;

        // Subtle curved control point for natural sword arc
        const mx = (sx + ex) * 0.5 + (i % 2 === 0 ? 32 : -32);
        const my = (sy + ey) * 0.5 + (i % 2 === 0 ? -24 : 24);

        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        // Outer crimson/silver refraction bloom
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(mx, my, ex, ey);
        ctx.strokeStyle = `rgba(255, 90, 110, ${0.42 * fade})`;
        ctx.lineWidth = s.width * 4.5 * fade;
        ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(255, 110, 130, 0.85)';
        ctx.shadowBlur = 24;
        ctx.stroke();

        // Crisp razor-white blade core
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(mx, my, ex, ey);
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.95 * fade})`;
        ctx.lineWidth = Math.max(1, s.width * fade);
        ctx.shadowColor = 'rgba(255, 255, 255, 0.95)';
        ctx.shadowBlur = 12;
        ctx.stroke();

        // Sparks flying along the blade trail
        for (const sp of sparks) {
          if (sp.slashIdx !== i) continue;
          const u = sp.t * easeOut;
          const px = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * mx + u * u * ex;
          const py = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * my + u * u * ey;
          const baseAng = Math.atan2(s.y1 * height - sy, s.x1 * width - sx) + sp.angleOff;
          const dist = sp.speed * elapsed;
          const dx = px + Math.cos(baseAng) * dist;
          const dy = py + Math.sin(baseAng) * dist + 18 * elapsed * elapsed;
          ctx.fillStyle = `rgba(255, 225, 200, ${0.85 * fade})`;
          ctx.beginPath();
          ctx.arc(dx, dy, sp.size * fade, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Soft radial lens bloom when the "67" batch emblem reveals
      if (ct >= 7.5 && ct <= 10.8) {
        const p = Math.sin(Math.min(1, (ct - 7.5) / 3.2) * Math.PI);
        const grad = ctx.createRadialGradient(
          width / 2,
          height / 2,
          10,
          width / 2,
          height / 2,
          Math.max(width, height) * 0.45
        );
        grad.addColorStop(0, `rgba(255, 255, 255, ${0.22 * p})`);
        grad.addColorStop(0.5, `rgba(255, 255, 255, ${0.06 * p})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // Trigger smooth exit slightly before video ends so there's zero abrupt cut
      if (ct >= 10.35 && !doneRef.current) {
        finishIntro();
      }
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [dismissed, finishIntro]);

  if (dismissed) return null;

  return (
    <div
      data-intro-active="true"
      data-playing={playing}
      role="dialog"
      aria-label="The 67 Batch opening animation"
      className={`cinematic-intro fixed inset-0 z-[60] overflow-hidden bg-background transition-all duration-500 ease-out ${
        exiting ? 'scale-[1.03] opacity-0' : 'scale-100 opacity-100'
      }`}
    >
      <video
        ref={videoRef}
        src="./media/hand-animation.mp4"
        poster="./media/hand-animation-poster.jpg"
        playsInline
        preload="auto"
        onPlaying={() => setPlaying(true)}
        onEnded={finishIntro}
        onError={finishIntro}
        aria-hidden="true"
        className="cinematic-hands absolute inset-0 size-full object-contain"
      />

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="cinematic-batch text-center">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.35em] text-primary">
            {SCHOOL_NAME} · 2026–2027
          </p>
          <div className="cinematic-digits font-display font-semibold leading-none text-silver text-glow">
            67
          </div>
          <p className="mt-5 text-sm font-medium uppercase tracking-[0.3em] text-foreground">
            The 67 Batch
          </p>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-8 flex items-center justify-center gap-3 px-4">
        {needsUnmute ? (
          <button
            type="button"
            onClick={() => {
              const video = videoRef.current;
              if (!video) return;
              video.muted = false;
              video
                .play()
                .then(() => setNeedsUnmute(false))
                .catch(() => setNeedsUnmute(true));
            }}
            className="btn-glass h-11 px-5 text-sm font-medium"
          >
            <Volume2 className="size-4" />
            Sound on
          </button>
        ) : null}

        <button
          type="button"
          onClick={finishIntro}
          aria-label="Skip intro"
          className="btn-glass h-11 px-5 text-sm font-medium"
        >
          <SkipForward className="size-4" />
          Skip
        </button>
      </div>
    </div>
  );
}
