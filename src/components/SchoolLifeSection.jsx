import {
  Bell,
  BookOpen,
  Bus,
  Laugh,
  Sparkles,
  Theater,
  Trophy,
  Utensils,
} from 'lucide-react';
import { SCHOOL_LIFE } from '../data/memories';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

const ICON_MAP = {
  book: BookOpen,
  lunch: Utensils,
  trophy: Trophy,
  stage: Theater,
  bus: Bus,
  festival: Sparkles,
  laugh: Laugh,
  bell: Bell,
};

export function SchoolLifeSection() {
  return (
    <section id="school-life" className="scroll-mt-28 px-4 py-20 md:py-28">
      <SectionHeader
        eyebrow="Between the bells"
        title="School Life"
        subtitle="The little things that turned out to be everything."
      />

      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4">
        {SCHOOL_LIFE.map((item, i) => {
          const Icon = ICON_MAP[item.icon] ?? Sparkles;
          return (
            <li key={item.title}>
              <Reveal delay={(i % 4) * 90} className="h-full">
                <article className="glass glass-sheen glass-interactive group h-full rounded-3xl p-5 hover:-translate-y-1.5 md:p-7">
                  <div className="grid size-12 place-items-center rounded-2xl border border-white/30 bg-white/15 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                    <Icon className="size-5 text-foreground" aria-hidden="true" />
                  </div>
                  <p className="mt-5 text-xs tabular-nums tracking-[0.3em] text-primary">
                    {String(i + 1).padStart(2, '0')}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-medium leading-tight text-foreground md:text-3xl">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {item.text}
                  </p>
                </article>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
