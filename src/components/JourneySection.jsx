import { JOURNEY_CHAPTERS } from '../data/memories';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

export function JourneySection() {
  return (
    <section id="journey" className="scroll-mt-28 px-4 py-20 md:py-28">
      <SectionHeader
        eyebrow="Chapter by chapter"
        title="Our Journey"
        subtitle="From our first day to our last goodbye."
      />

      <ol className="relative mx-auto max-w-4xl">
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-4 top-0 w-px bg-gradient-to-b from-transparent via-primary/60 to-transparent md:left-1/2"
        />

        {JOURNEY_CHAPTERS.map((chapter, idx) => (
          <li
            key={chapter.title}
            className="relative pb-8 pl-12 last:pb-0 md:grid md:grid-cols-2 md:gap-16 md:pb-12 md:pl-0"
          >
            <span
              aria-hidden="true"
              className="absolute left-4 top-8 size-3.5 -translate-x-1/2 rounded-full bg-primary shadow-[var(--shadow-glow)] ring-4 ring-primary/20 md:left-1/2"
            />
            <Reveal
              className={idx % 2 === 1 ? 'md:col-start-2' : 'md:text-right'}
            >
              <article className="glass glass-sheen glass-interactive rounded-3xl p-6 md:p-7">
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
                  Chapter {String(idx + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-2 font-display text-3xl font-medium text-foreground">
                  {chapter.title}
                </h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">
                  {chapter.text}
                </p>
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
