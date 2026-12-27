import { useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { SCHOOL_NAME } from '../data/memories';

function BatchPill({ className = '' }) {
  const [taps, setTaps] = useState(0);

  return (
    <button
      type="button"
      onClick={() => setTaps((t) => t + 1)}
      aria-label="We are the 67 batch — tap for fun"
      className={`glass glass-sheen inline-flex items-center gap-3 rounded-full py-2 pl-2.5 pr-5 transition-transform active:scale-95 ${className}`}
    >
      <span
        key={taps}
        aria-hidden="true"
        className="flex items-end gap-1 font-display text-3xl font-semibold leading-none text-silver text-glow"
      >
        <span className={`inline-block ${taps > 0 ? 'animate-six' : 'animate-floaty'}`}>6</span>
        <span
          className={`inline-block ${taps > 0 ? 'animate-seven' : 'animate-floaty'}`}
          style={taps > 0 ? undefined : { animationDelay: '-1.5s' }}
        >
          7
        </span>
      </span>
      <span className="text-left text-[0.7rem] font-semibold uppercase leading-tight tracking-[0.25em] text-primary">
        {taps % 2 === 1 ? 'Six… Seven!' : 'The 67 Batch'}
      </span>
    </button>
  );
}

export function HeroSection() {
  const [transitioning, setTransitioning] = useState(false);

  const handleEnter = () => {
    setTransitioning(true);
    window.setTimeout(() => {
      document.getElementById('music')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => setTransitioning(false), 350);
    }, 550);
  };

  return (
    <section
      id="top"
      className="relative isolate flex min-h-svh items-center justify-center overflow-hidden px-4 pb-16 pt-28"
    >
      <div className="glass glass-sheen glass-interactive w-full max-w-3xl rounded-[2.25rem] px-6 py-12 text-center md:px-14 md:py-16">
        <p
          className="animate-rise text-xs font-semibold uppercase tracking-[0.4em] text-primary"
          style={{ animationDelay: '0.15s' }}
        >
          Our Golden Days
        </p>

        <h1
          className="mt-6 animate-rise font-display text-5xl font-medium uppercase leading-[1.05] tracking-[0.1em] text-silver text-glow text-balance md:text-7xl"
          style={{ animationDelay: '0.45s' }}
        >
          Our School Memories
        </h1>

        <p
          className="mt-7 animate-rise font-display text-3xl text-foreground md:text-4xl"
          style={{ animationDelay: '0.85s' }}
        >
          {SCHOOL_NAME}
        </p>

        <p
          className="mt-2 animate-rise text-sm font-medium uppercase tracking-[0.3em] text-muted-foreground"
          style={{ animationDelay: '1.1s' }}
        >
          Batch 202<span className="font-bold text-primary text-glow">6</span>–202
          <span className="font-bold text-primary text-glow">7</span>
        </p>

        <div className="mt-6 animate-rise" style={{ animationDelay: '1.25s' }}>
          <BatchPill />
        </div>

        <p
          className="mx-auto mt-8 max-w-md animate-rise font-display text-xl italic text-foreground/90 md:text-2xl"
          style={{ animationDelay: '1.4s' }}
        >
          “Some journeys end, but memories last forever.”
        </p>

        <p
          className="mt-4 animate-rise text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground"
          style={{ animationDelay: '1.55s' }}
        >
          Preserved by <span className="text-foreground">Krushna Londhe</span>
        </p>

        <div className="mt-10 animate-rise" style={{ animationDelay: '1.75s' }}>
          <button type="button" onClick={handleEnter} className="btn-glow">
            Enter Memories
            <ArrowDown className="size-4" />
          </button>
        </div>
      </div>

      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-50 bg-radial from-white/25 via-white/10 to-background transition-opacity duration-700 ${
          transitioning ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </section>
  );
}
