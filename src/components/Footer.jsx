import { Heart } from 'lucide-react';
import { BATCH_NAME, SCHOOL_NAME } from '../data/memories';

export function Footer() {
  return (
    <footer className="px-4 pb-10">
      <div className="glass mx-auto max-w-6xl rounded-3xl px-6 py-10 text-center">
        <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          Made with{' '}
          <Heart className="size-4 fill-primary text-primary" aria-label="love" />{' '}
          by {BATCH_NAME}
        </p>
        <p className="mt-3 font-display text-3xl font-medium text-silver">
          {SCHOOL_NAME}
        </p>
        <p className="mt-3 font-display text-xl italic text-muted-foreground">
          “Forever Connected, Forever Remembered.”
        </p>
        <a href="#top" className="btn-glass mt-7 px-5 py-2.5 text-sm">
          Back to the beginning
        </a>
      </div>
    </footer>
  );
}
