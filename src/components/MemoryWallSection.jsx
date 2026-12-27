import { useState } from 'react';
import { Send } from 'lucide-react';
import { INITIAL_WALL_MESSAGES, NOTE_KINDS } from '../data/memories';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

const WALL_STORAGE_KEY = 'gaondevi_golden_days_wall_v1';

export function MemoryWallSection({ onNotify }) {
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(WALL_STORAGE_KEY);
      if (!saved) return INITIAL_WALL_MESSAGES;
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return INITIAL_WALL_MESSAGES;
      const hasFeatured = parsed.some((m) => m.id === 'krushna-londhe-featured');
      return hasFeatured ? parsed : [INITIAL_WALL_MESSAGES[0], ...parsed];
    } catch {
      return INITIAL_WALL_MESSAGES;
    }
  });
  const [name, setName] = useState('');
  const [kind, setKind] = useState('Special message');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = name.trim().slice(0, 40);
    const cleanMessage = message.trim().slice(0, 400);
    if (!cleanName) {
      onNotify?.('Please add your name', 'error');
      return;
    }
    if (!cleanMessage) {
      onNotify?.('Please write a message', 'error');
      return;
    }

    const entry = {
      id: `note-${Date.now()}`,
      name: cleanName,
      kind,
      message: cleanMessage,
    };
    const next = [entry, ...messages];
    setMessages(next);
    try {
      localStorage.setItem(WALL_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage failure
    }
    setMessage('');
    onNotify?.('Your note is on the wall');
  };

  return (
    <section id="memory-wall" className="scroll-mt-28 px-4 py-20 md:py-28">
      <SectionHeader
        eyebrow="Leave your mark"
        title="Memory Wall"
        subtitle="Write it here, so it never fades."
      />

      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start">
        <Reveal>
          <form
            onSubmit={handleSubmit}
            className="glass glass-sheen grid gap-4 rounded-3xl p-6 md:p-8"
          >
            <h3 className="font-display text-3xl font-medium text-foreground">
              Add your note
            </h3>

            <label className="grid gap-2 text-sm">
              <span className="text-muted-foreground">Your name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={40}
                required
                placeholder="e.g. Sneha"
                className="field"
              />
            </label>

            <label className="grid gap-2 text-sm">
              <span className="text-muted-foreground">What are you sharing?</span>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value)}
                className="field"
              >
                {NOTE_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-2 text-sm">
              <span className="text-muted-foreground">Your message</span>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={400}
                required
                rows={5}
                placeholder="A memory, a thank you, a goodbye…"
                className="field resize-none"
              />
              <span className="text-right text-xs tabular-nums text-muted-foreground">
                {message.length}/400
              </span>
            </label>

            <button type="submit" className="btn-glow">
              <Send className="size-4" />
              Post to the wall
            </button>
          </form>
        </Reveal>

        {messages.length === 0 ? (
          <p className="glass rounded-3xl px-6 py-12 text-center text-muted-foreground">
            The wall is waiting for its first note. Write yours.
          </p>
        ) : (
          <ul className="columns-1 gap-5 sm:columns-2">
            {messages.map((item, idx) => (
              <li key={item.id} className="mb-5 break-inside-avoid">
                <article
                  className="glass glass-sheen glass-interactive animate-floaty rounded-3xl p-6"
                  style={{
                    animationDelay: `${-(idx % 5) * 1.3}s`,
                    animationDuration: `${6 + (idx % 3)}s`,
                  }}
                >
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-primary">
                    {item.kind}
                  </p>
                  <p className="mt-3 whitespace-pre-wrap break-words font-display text-xl leading-relaxed text-foreground">
                    “{item.message}”
                  </p>
                  <p className="mt-4 text-sm text-muted-foreground">— {item.name}</p>
                </article>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
