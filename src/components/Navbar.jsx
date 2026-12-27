import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Cpu, Gauge, Menu, Sparkles, X, Zap } from 'lucide-react';
import { NAV_LINKS } from '../data/memories';

const MODE_OPTIONS = [
  { id: 'auto', label: 'Auto', desc: 'Adjusts automatically to device speed', Icon: Cpu },
  { id: 'low', label: 'Low', desc: 'No blur or heavy loops · fastest for low-end', Icon: Zap },
  { id: 'normal', label: 'Normal', desc: 'Light glass & smooth everyday balance', Icon: Gauge },
  { id: 'high', label: 'High', desc: 'Full Liquid Glass & crossfading photos', Icon: Sparkles },
  { id: 'ultra', label: 'Ultra', desc: 'Deepest refraction & 60fps glow particles', Icon: Sparkles },
];

export function Navbar({ mode, resolvedQuality, onSelectMode }) {
  const [open, setOpen] = useState(false);
  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuWrapRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!modeMenuOpen) return;
    const onPointerDown = (e) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target)) {
        setModeMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModeMenuOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modeMenuOpen]);

  const activeOpt = MODE_OPTIONS.find((m) => m.id === mode) ?? MODE_OPTIONS[0];
  const resolvedLabel =
    resolvedQuality.charAt(0).toUpperCase() + resolvedQuality.slice(1);
  const ActiveIcon = activeOpt.Icon;

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-6 md:pt-5">
      <nav
        aria-label="Main"
        className={`mx-auto max-w-6xl rounded-[1.75rem] transition-all duration-500 ${
          scrolled || open || modeMenuOpen ? 'glass-strong' : 'border border-transparent'
        }`}
      >
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 md:px-5">
          <a href="#top" className="min-w-0" onClick={() => setOpen(false)}>
            <span className="block truncate font-display text-2xl font-medium tracking-wide text-silver">
              Our Golden Days
            </span>
          </a>

          <div className="flex items-center gap-2">
            <ul className="hidden items-center gap-1 lg:flex">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>

            <div ref={menuWrapRef} className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={modeMenuOpen}
                aria-label={`Performance mode: ${activeOpt.label}${
                  mode === 'auto' ? ` (${resolvedLabel})` : ''
                }`}
                onClick={() => setModeMenuOpen((v) => !v)}
                className={`btn-glass h-11 shrink-0 px-3.5 text-xs font-semibold tracking-wide sm:text-sm ${
                  resolvedQuality === 'low'
                    ? 'border-emerald-300/60 bg-emerald-400/15 text-emerald-100'
                    : ''
                }`}
              >
                <ActiveIcon className="size-4 shrink-0" aria-hidden="true" />
                <span>
                  {mode === 'auto' ? `Auto · ${resolvedLabel}` : activeOpt.label}
                </span>
                <ChevronDown
                  className={`size-3.5 shrink-0 transition-transform duration-200 ${
                    modeMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {modeMenuOpen ? (
                <div
                  role="listbox"
                  aria-label="Select performance mode"
                  className="glass-strong glass-sheen absolute right-0 top-13 z-50 w-68 rounded-2xl p-2 shadow-2xl"
                >
                  <p className="px-3 pb-1.5 pt-1 text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                    Performance Mode
                  </p>
                  {MODE_OPTIONS.map((opt) => {
                    const selected = opt.id === mode;
                    const OptIcon = opt.Icon;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          onSelectMode(opt.id);
                          setModeMenuOpen(false);
                        }}
                        className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
                          selected
                            ? 'bg-white/18 text-white'
                            : 'text-foreground/85 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <OptIcon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold leading-tight">
                            {opt.label}
                            {opt.id === 'auto' ? ` (${resolvedLabel})` : ''}
                          </span>
                          <span className="block text-[0.7rem] text-muted-foreground">
                            {opt.desc}
                          </span>
                        </span>
                        {selected ? (
                          <Check className="size-4 shrink-0 text-emerald-300" aria-hidden="true" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <button
              type="button"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="btn-glass size-11 shrink-0 p-0 lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {open ? (
          <ul className="grid gap-1 px-3 pb-4 lg:hidden">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-2xl px-4 py-3 text-base text-foreground transition-colors hover:bg-foreground/10"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </nav>
    </header>
  );
}
