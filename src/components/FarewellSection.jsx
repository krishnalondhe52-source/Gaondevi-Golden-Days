import { Bell } from 'lucide-react';
import { BATCH_NAME } from '../data/memories';
import { Reveal } from './Reveal';

export function FarewellSection() {
  return (
    <section
      id="farewell"
      className="relative isolate flex min-h-svh scroll-mt-28 items-center justify-center overflow-hidden px-4 py-24"
    >
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -z-10 size-[90vmin] -translate-x-1/2 -translate-y-1/2"
      >
        <div className="size-full animate-glow-pulse rounded-full bg-radial from-white/22 via-white/10 to-transparent blur-3xl" />
      </div>

      <div className="mx-auto max-w-4xl text-center">
        <Reveal>
          <Bell className="mx-auto size-12 animate-bell text-primary" aria-hidden="true" />
        </Reveal>

        <Reveal delay={200}>
          <h2 className="mt-10 font-display text-4xl font-medium uppercase leading-[1.2] tracking-[0.08em] text-silver text-glow text-balance md:text-6xl">
            The bell may ring for the last time, but our memories will echo forever.
          </h2>
        </Reveal>

        <Reveal delay={500}>
          <p className="mt-10 text-sm font-semibold uppercase tracking-[0.4em] text-primary">
            {BATCH_NAME} ❤️
          </p>
        </Reveal>

        <Reveal delay={750}>
          <p className="mt-6 font-display text-2xl italic text-foreground/90 md:text-3xl">
            Not the end, just a beautiful chapter of our lives.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
