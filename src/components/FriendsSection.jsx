import { Crown } from 'lucide-react';
import { FRIENDS } from '../data/memories';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

const FEATURED_CREATOR = 'Krushna Londhe';

function getInitials(name) {
  return name
    .replace(/^(Mrs?|Ms|Dr)\.\s*/i, '')
    .split(' ')
    .map((part) => part[0] ?? '')
    .slice(0, 2)
    .join('');
}

export function AvatarRing({ name, large = false, golden = false }) {
  return (
    <div className="relative inline-flex shrink-0 flex-col items-center">
      {golden ? (
        <Crown
          aria-hidden="true"
          className="mb-1 size-6 fill-amber-400 text-amber-200 drop-shadow-[0_0_10px_rgba(251,191,36,0.85)]"
        />
      ) : null}
      <div
        aria-hidden="true"
        className={`relative grid shrink-0 place-items-center rounded-full p-[2px] ${
          golden
            ? 'bg-gradient-to-br from-amber-200 via-amber-400 to-yellow-600 shadow-[0_0_28px_-4px_rgba(251,191,36,0.65)]'
            : 'bg-gradient-to-br from-white/75 via-white/30 to-white/10 shadow-[var(--shadow-glow)]'
        } ${large ? 'size-24' : 'size-16'}`}
      >
        <div
          className={`grid size-full place-items-center rounded-full backdrop-blur-md ${
            golden ? 'bg-amber-950/60' : 'bg-black/45'
          }`}
        >
          <span
            className={`font-display font-medium ${
              golden
                ? 'bg-gradient-to-b from-amber-100 via-amber-300 to-yellow-500 bg-clip-text text-transparent'
                : 'text-silver'
            } ${large ? 'text-4xl' : 'text-2xl'}`}
          >
            {getInitials(name)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function FriendsSection() {
  return (
    <section id="friends" className="scroll-mt-28 px-4 py-20 md:py-28">
      <SectionHeader
        eyebrow="The ones who made it home"
        title="Friends Forever"
        subtitle="Strangers once, memories forever."
      />

      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-5">
        {FRIENDS.map((friend, i) => {
          const isKing = friend === FEATURED_CREATOR;
          return (
            <li key={friend}>
              <Reveal delay={(i % 5) * 70} className="h-full">
                <article
                  className={`glass glass-sheen glass-interactive flex h-full flex-col items-center justify-center gap-3 rounded-3xl px-3 py-6 text-center hover:-translate-y-1.5 ${
                    isKing
                      ? 'border-amber-300/60 shadow-[inset_0_1.5px_0_rgba(253,230,138,0.65),0_20px_48px_-16px_rgba(251,191,36,0.35)]'
                      : ''
                  }`}
                >
                  <AvatarRing name={friend} golden={isKing} />
                  <div>
                    <h3
                      className={`font-display text-xl font-semibold leading-tight text-balance ${
                        isKing
                          ? 'bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent drop-shadow-[0_0_14px_rgba(251,191,36,0.45)]'
                          : 'font-medium text-foreground'
                      }`}
                    >
                      {friend}
                    </h3>
                    {isKing ? (
                      <p className="mt-1 text-[0.65rem] font-semibold uppercase tracking-[0.26em] text-amber-200/90">
                        Made by
                      </p>
                    ) : null}
                  </div>
                </article>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
