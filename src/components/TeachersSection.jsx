import { Heart } from 'lucide-react';
import { TEACHERS } from '../data/memories';
import { AvatarRing } from './FriendsSection';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

export function TeachersSection() {
  return (
    <section id="teachers" className="scroll-mt-28 px-4 py-20 md:py-28">
      <SectionHeader
        eyebrow="With gratitude"
        title="Our Respected Teachers"
        subtitle="They held the light so we could find our way."
      />

      <ul className="mx-auto grid max-w-5xl gap-4 md:grid-cols-2 md:gap-6">
        {TEACHERS.map((teacher, i) => (
          <li key={teacher.name}>
            <Reveal delay={(i % 2) * 120} className="h-full">
              <article className="glass glass-sheen glass-interactive flex h-full flex-col items-center rounded-3xl px-6 py-9 text-center hover:-translate-y-1.5">
                <AvatarRing name={teacher.name} large />
                <h3 className="mt-5 font-display text-3xl font-medium text-foreground">
                  {teacher.name}
                </h3>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
                  {teacher.role}
                </p>
                <p className="mt-5 font-display text-xl italic leading-relaxed text-muted-foreground">
                  “{teacher.message}”
                </p>
                <Heart className="mt-5 size-4 fill-primary text-primary" aria-hidden="true" />
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
