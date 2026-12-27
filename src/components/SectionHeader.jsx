import { Reveal } from './Reveal';

export function SectionHeader({ eyebrow, title, subtitle }) {
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center md:mb-16">
      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.35em] text-primary">
        {eyebrow}
      </p>
      <h2 className="font-display text-4xl font-medium uppercase tracking-[0.12em] text-silver text-balance md:text-6xl">
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-5 font-display text-xl italic text-muted-foreground md:text-2xl">
          {subtitle}
        </p>
      ) : null}
      <div className="mx-auto mt-7 h-px w-24 bg-gradient-to-r from-transparent via-primary to-transparent" />
    </Reveal>
  );
}
