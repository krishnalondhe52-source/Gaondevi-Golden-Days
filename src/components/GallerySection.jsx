import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Loader2,
  Maximize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BATCH_NAME,
  INITIAL_PHOTOS,
  PHOTO_CATEGORIES,
  SCHOOL_NAME,
} from '../data/memories';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

const PHOTOS_STORAGE_KEY = 'gaondevi_golden_days_photos_v1';

const ruledLinesStyle = {
  backgroundImage:
    'repeating-linear-gradient(to bottom, transparent 0 1.75rem, rgba(71, 85, 105, 0.24) 1.75rem calc(1.75rem + 1px))',
};

function RuledPage({ side, children }) {
  const spineShadow = {
    boxShadow: `inset ${side === 'right' ? '' : '-'}22px 0 26px -20px rgba(15, 23, 42, 0.42)`,
  };
  return (
    <div
      className={`relative flex size-full flex-col overflow-hidden bg-slate-100 p-4 text-slate-900 sm:p-6 ${
        side === 'right' ? 'rounded-r-2xl rounded-l-sm' : 'rounded-l-2xl rounded-r-sm'
      }`}
      style={{ ...ruledLinesStyle, ...spineShadow }}
    >
      {children}
    </div>
  );
}

function NotebookFront({ photo, number, show, onZoom }) {
  return (
    <RuledPage side="right">
      <div className="relative mx-auto mt-2 min-h-0 w-full flex-1 -rotate-1">
        <span className="absolute -top-2 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rotate-2 rounded-sm bg-white/80 shadow-xs" />
        <div className="relative size-full overflow-hidden rounded-md border-4 border-white bg-slate-200 shadow-lg">
          {show ? (
            <img
              src={photo.src}
              alt={photo.caption || `${photo.category} memory`}
              loading="lazy"
              className="size-full object-cover"
            />
          ) : null}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onZoom?.(photo);
            }}
            aria-label={`Zoom photo: ${photo.caption || photo.category}`}
            className="absolute bottom-2 right-2 grid size-10 place-items-center rounded-full border border-white/50 bg-black/55 text-white backdrop-blur-md transition hover:scale-105 hover:bg-black/75"
          >
            <Maximize2 className="size-4" />
          </button>
        </div>
      </div>
      <div className="mt-4 flex min-h-12 items-end justify-between gap-3">
        <p className="min-w-0 font-display text-lg italic leading-tight md:hidden">
          {photo.caption || `${photo.category} memory`}
        </p>
        <span className="hidden text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-slate-600 md:block">
          {photo.category}
        </span>
        <span className="shrink-0 font-display text-sm italic text-slate-600">{number}</span>
      </div>
    </RuledPage>
  );
}

function NotebookBack({ photo }) {
  return (
    <RuledPage side="left">
      <div className="flex flex-1 flex-col justify-center gap-4 px-2">
        <span className="text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-slate-600">
          {photo.category}
        </span>
        <p className="font-display text-2xl italic leading-[1.75rem] lg:text-3xl lg:leading-[2.6rem]">
          {photo.caption || 'A day we would live again.'}
        </p>
        {photo.by ? (
          <p className="text-sm text-slate-600">— added by {photo.by}</p>
        ) : null}
      </div>
    </RuledPage>
  );
}

function MemoryNotebook({ photos, onAdd, onZoomPhoto }) {
  const [page, setPage] = useState(0);
  const [turningIdx, setTurningIdx] = useState(null);
  const turnTimerRef = useRef(null);
  const swipeStartRef = useRef(null);

  const sheets = useMemo(() => {
    const first = photos[0];
    return [
      {
        key: 'cover',
        front: (
          <div className="glass-sheen relative flex size-full flex-col items-center justify-center gap-4 rounded-r-2xl rounded-l-sm border border-white/30 bg-gradient-to-br from-[#131926] via-[#0e131e] to-[#080b12] p-6 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.38),0_24px_56px_-18px_rgba(0,0,0,0.8)]">
            <span className="absolute inset-y-0 left-0 w-4 rounded-l-sm bg-black/55 shadow-[inset_-2px_0_6px_rgba(255,255,255,0.12)]" />
            <span className="text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-primary">
              A Golden Day Memory of
            </span>
            <p className="font-display text-4xl leading-tight text-foreground sm:text-5xl">
              {SCHOOL_NAME}
            </p>
            <span className="h-px w-16 bg-white/45" />
            <span className="font-display text-2xl text-silver">2026–2027</span>
            <span className="absolute bottom-5 text-xs text-primary">Tap or swipe to open</span>
          </div>
        ),
        back: first ? (
          <NotebookBack photo={first} />
        ) : (
          <RuledPage side="left">{null}</RuledPage>
        ),
      },
      ...photos.map((photo, idx) => {
        const nextPhoto = photos[idx + 1];
        return {
          key: photo.key,
          front: (
            <NotebookFront
              photo={photo}
              number={idx + 1}
              show={Math.abs(idx + 1 - page) <= 3}
              onZoom={onZoomPhoto}
            />
          ),
          back: nextPhoto ? (
            <NotebookBack photo={nextPhoto} />
          ) : (
            <RuledPage side="left">
              <p className="m-auto px-2 text-center font-display text-3xl italic leading-[3.5rem]">
                Every page ends, the memories don’t.
              </p>
            </RuledPage>
          ),
        };
      }),
      {
        key: 'end',
        front: (
          <RuledPage side="right">
            <div className="m-auto px-2 text-center">
              <p className="font-display text-3xl italic leading-[3.2rem]">
                Not the end, just a beautiful chapter of our lives.
              </p>
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-slate-600">
                {BATCH_NAME}
              </p>
            </div>
          </RuledPage>
        ),
        back: <RuledPage side="left">{null}</RuledPage>,
      },
    ];
  }, [photos, page, onZoomPhoto]);

  const maxPage = sheets.length - 1;

  useEffect(() => {
    return () => {
      if (turnTimerRef.current) window.clearTimeout(turnTimerRef.current);
    };
  }, []);

  const goTo = useCallback(
    (next) => {
      const clamped = Math.max(0, Math.min(maxPage, next));
      if (clamped === page) return;
      const activeSheet = clamped > page ? page : clamped;
      setTurningIdx(activeSheet);
      if (turnTimerRef.current) window.clearTimeout(turnTimerRef.current);
      turnTimerRef.current = window.setTimeout(() => {
        setTurningIdx(null);
      }, 680);
      setPage(clamped);
    },
    [page, maxPage]
  );

  return (
    <Reveal className="mb-14 flex flex-col items-center">
      <h3 className="font-display text-2xl italic text-silver text-center md:text-3xl">
        A Golden Day Memory of {SCHOOL_NAME} 2026–2027
      </h3>
      <p className="mt-2 text-xs uppercase tracking-[0.25em] text-muted-foreground">
        Tap or swipe a page to turn it.
      </p>

      <div
        className="perspective-book relative mt-7 h-[430px] w-full max-w-[330px] select-none sm:h-[470px] sm:max-w-[360px] md:h-[460px] md:max-w-[740px]"
        style={{ touchAction: 'pan-y' }}
        onPointerDown={(e) => {
          swipeStartRef.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          if (!swipeStartRef.current) return;
          const dx = e.clientX - swipeStartRef.current.x;
          const dy = e.clientY - swipeStartRef.current.y;
          swipeStartRef.current = null;
          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            goTo(dx < 0 ? page + 1 : page - 1);
          }
        }}
        onPointerCancel={() => {
          swipeStartRef.current = null;
        }}
      >
        {/* Subtle book spine crease on desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-2 left-1/2 z-0 hidden w-px -translate-x-1/2 bg-white/15 md:block"
        />

        {sheets.map((sheet, idx) => {
          const flipped = idx < page;
          const isTurning = idx === turningIdx;
          const isCurrent = idx === page || idx === page - 1;
          const stackZ = isTurning
            ? sheets.length * 3
            : flipped
              ? idx + 1
              : sheets.length - idx;
          return (
            <div
              key={sheet.key}
              className={`transform-3d page-sheet absolute inset-y-0 left-0 w-full origin-left md:left-1/2 md:w-1/2 ${
                flipped ? 'page-flipped' : ''
              }`}
              style={{ zIndex: stackZ }}
            >
              <div
                onClick={() => goTo(page + 1)}
                className={`backface-hidden absolute inset-0 ${
                  isCurrent || isTurning ? 'shadow-2xl' : ''
                } ${page === idx && page < maxPage ? 'cursor-pointer' : ''}`}
              >
                {sheet.front}
              </div>
              <div
                onClick={() => goTo(page - 1)}
                className={`backface-hidden rotate-y-180 absolute inset-0 cursor-pointer max-md:hidden ${
                  isCurrent || isTurning ? 'shadow-2xl' : ''
                }`}
              >
                {sheet.back}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex items-center gap-4">
        <button
          type="button"
          onClick={() => goTo(page - 1)}
          disabled={page === 0}
          aria-label="Previous page"
          className="btn-glass size-12 p-0"
        >
          <ChevronLeft className="size-5" />
        </button>
        <span className="min-w-28 text-center text-sm text-muted-foreground" aria-live="polite">
          {page === 0 ? 'Cover' : `Page ${page} of ${maxPage}`}
        </span>
        <button
          type="button"
          onClick={() => goTo(page + 1)}
          disabled={page === maxPage}
          aria-label="Next page"
          className="btn-glass size-12 p-0"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>

      <button type="button" onClick={onAdd} className="btn-glow mt-6">
        <ImagePlus className="size-4" />
        Add a photo to the notebook
      </button>
    </Reveal>
  );
}

async function compressImageToDataUrl(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    throw new Error('Could not read this photo');
  }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const dims = { width: canvas.width, height: canvas.height };
  bitmap.close();
  return {
    dataUrl: canvas.toDataURL('image/jpeg', 0.84),
    ...dims,
  };
}

function AddPhotoModal({ open, onClose, onAddPhoto, onNotify }) {
  const dialogRef = useRef(null);
  const fileInputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState('Friends');
  const [uploaderName, setUploaderName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      if (preview) URL.revokeObjectURL(preview);
      setPreview(null);
      setCaption('');
      setUploaderName('');
      return;
    }
    const prevFocus = document.activeElement;
    dialogRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (prevFocus instanceof HTMLElement) prevFocus.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      onNotify?.('Please choose a photo first', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const { dataUrl, width, height } = await compressImageToDataUrl(file);
      onAddPhoto({
        key: `user-${Date.now()}`,
        src: dataUrl,
        caption: caption.trim().slice(0, 120),
        category,
        by: uploaderName.trim().slice(0, 40),
        width,
        height,
      });
      onNotify?.('Your photo is now part of our memories');
      onClose();
    } catch {
      onNotify?.('This photo type isn’t supported. Try a JPG or PNG.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add a photo"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-3 backdrop-blur-md sm:p-5"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="glass-strong glass-sheen relative max-h-full w-full max-w-md overflow-y-auto rounded-3xl p-6 focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="btn-glass absolute right-4 top-4 size-11 p-0"
        >
          <X className="size-5" />
        </button>

        <h3 className="font-display text-3xl font-medium text-foreground">Add a photo</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Share a moment with the whole batch.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
          <label className="grid gap-2 text-sm">
            <span className="text-muted-foreground">Photo</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              required
              onChange={(e) => {
                const file = e.currentTarget.files?.[0];
                setPreview((prev) => {
                  if (prev) URL.revokeObjectURL(prev);
                  return file ? URL.createObjectURL(file) : null;
                });
              }}
              className="field file:mr-3 file:rounded-full file:border-0 file:bg-white file:px-3 file:py-1 file:text-sm file:font-medium file:text-slate-900"
            />
          </label>

          {preview ? (
            <img
              src={preview}
              alt="Selected photo preview"
              className="max-h-52 w-full rounded-2xl object-cover"
            />
          ) : null}

          <label className="grid gap-2 text-sm">
            <span className="text-muted-foreground">Caption</span>
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              maxLength={120}
              placeholder="What was happening here?"
              className="field"
            />
          </label>

          <label className="grid gap-2 text-sm">
            <span className="text-muted-foreground">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="field"
            >
              {PHOTO_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-2 text-sm">
            <span className="text-muted-foreground">Your name (optional)</span>
            <input
              value={uploaderName}
              onChange={(e) => setUploaderName(e.target.value)}
              maxLength={40}
              placeholder="Who is adding this?"
              className="field"
            />
          </label>

          <button type="submit" disabled={submitting} className="btn-glow mt-2">
            {submitting ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
            {submitting ? 'Adding…' : 'Add to gallery'}
          </button>
        </form>
      </div>
    </div>,
    document.body
  );
}

function LightboxModal({ photo, onClose, onPrev, onNext, hasMultiple }) {
  const dialogRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, originX: 0, originY: 0, moved: false });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [photo?.key]);

  useEffect(() => {
    const prevFocus = document.activeElement;
    dialogRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' && hasMultiple) onPrev?.();
      else if (e.key === 'ArrowRight' && hasMultiple) onNext?.();
      else if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(3.5, Number((z + 0.5).toFixed(2))));
      else if (e.key === '-') {
        setZoom((z) => {
          const next = Math.max(1, Number((z - 0.5).toFixed(2)));
          if (next === 1) setPan({ x: 0, y: 0 });
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (prevFocus instanceof HTMLElement) prevFocus.focus();
    };
  }, [onClose, onPrev, onNext, hasMultiple]);

  const applyZoom = (next) => {
    const clamped = Math.max(1, Math.min(3.5, Number(next.toFixed(2))));
    setZoom(clamped);
    if (clamped === 1) setPan({ x: 0, y: 0 });
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={photo.caption || `${photo.category} memory`}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/82 p-3 backdrop-blur-md sm:p-6"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="glass-strong glass-sheen relative flex h-[88%] max-h-[780px] min-h-[360px] w-full max-w-4xl flex-col overflow-hidden rounded-3xl p-3 focus:outline-none md:p-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Liquid Glass Toolbar: Zoom + Close */}
        <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => applyZoom(zoom - 0.5)}
              disabled={zoom <= 1}
              aria-label="Zoom out"
              className="btn-glass size-11 p-0"
            >
              <ZoomOut className="size-5" />
            </button>
            <span className="min-w-12 text-center text-xs font-semibold tabular-nums text-foreground/85">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => applyZoom(zoom + 0.5)}
              disabled={zoom >= 3.5}
              aria-label="Zoom in"
              className="btn-glass size-11 p-0"
            >
              <ZoomIn className="size-5" />
            </button>
            {zoom > 1 ? (
              <button
                type="button"
                onClick={() => applyZoom(1)}
                aria-label="Reset zoom"
                className="btn-glass size-11 p-0"
              >
                <RotateCcw className="size-4" />
              </button>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            {hasMultiple ? (
              <>
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Previous photo"
                  className="btn-glass size-11 p-0"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next photo"
                  className="btn-glass size-11 p-0"
                >
                  <ChevronRight className="size-5" />
                </button>
              </>
            ) : null}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close photo"
              className="btn-glass size-11 p-0"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        {/* Interactive Zoom & Pan Canvas */}
        <div
          className={`relative flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden rounded-2xl bg-black/45 select-none ${
            zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
          }`}
          style={{ touchAction: zoom > 1 ? 'none' : 'pan-y' }}
          onWheel={(e) => {
            e.preventDefault();
            applyZoom(zoom + (e.deltaY < 0 ? 0.25 : -0.25));
          }}
          onPointerDown={(e) => {
            dragRef.current = {
              active: true,
              startX: e.clientX,
              startY: e.clientY,
              originX: pan.x,
              originY: pan.y,
              moved: false,
            };
          }}
          onPointerMove={(e) => {
            if (!dragRef.current.active || zoom <= 1) return;
            const dx = e.clientX - dragRef.current.startX;
            const dy = e.clientY - dragRef.current.startY;
            if (Math.hypot(dx, dy) > 4) dragRef.current.moved = true;
            const maxPan = 220 * (zoom - 1);
            setPan({
              x: Math.max(-maxPan, Math.min(maxPan, dragRef.current.originX + dx)),
              y: Math.max(-maxPan, Math.min(maxPan, dragRef.current.originY + dy)),
            });
          }}
          onPointerUp={() => {
            const wasClick = !dragRef.current.moved;
            dragRef.current.active = false;
            if (wasClick) {
              applyZoom(zoom > 1 ? 1 : 2.2);
            }
          }}
          onPointerCancel={() => {
            dragRef.current.active = false;
          }}
        >
          <img
            src={photo.src}
            alt={photo.caption || `${photo.category} memory`}
            draggable={false}
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            }}
            className="h-full w-full object-contain transition-transform duration-150 ease-out will-change-transform"
          />
        </div>

        <div className="shrink-0 px-2 pb-1 pt-3 text-left">
          <h3 className="font-display text-xl font-medium text-foreground md:text-2xl">
            {photo.caption || `${photo.category} memory`}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            {photo.category}
            {photo.by ? ` · added by ${photo.by}` : ''}
            {' · Tap image or + / − to zoom'}
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
}

export function GallerySection({ onNotify }) {
  const [userPhotos, setUserPhotos] = useState(() => {
    try {
      const saved = localStorage.getItem(PHOTOS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [filter, setFilter] = useState('All');
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [addOpen, setAddOpen] = useState(false);

  const photos = useMemo(() => [...userPhotos, ...INITIAL_PHOTOS], [userPhotos]);
  const filteredPhotos = useMemo(
    () => (filter === 'All' ? photos : photos.filter((p) => p.category === filter)),
    [photos, filter]
  );

  const closeLightbox = useCallback(() => setSelectedPhoto(null), []);
  const closeAddModal = useCallback(() => setAddOpen(false), []);

  const stepLightbox = useCallback(
    (delta) => {
      if (!selectedPhoto || filteredPhotos.length < 2) return;
      const idx = filteredPhotos.findIndex((p) => p.key === selectedPhoto.key);
      const base = idx === -1 ? 0 : idx;
      const next = filteredPhotos[(base + delta + filteredPhotos.length) % filteredPhotos.length];
      if (next) setSelectedPhoto(next);
    },
    [selectedPhoto, filteredPhotos]
  );

  const handleAddPhoto = (photo) => {
    const next = [photo, ...userPhotos];
    setUserPhotos(next);
    try {
      localStorage.setItem(PHOTOS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage quota fallback: still visible in current session
    }
  };

  return (
    <section id="gallery" className="scroll-mt-28 px-4 py-20 md:py-28">
      <SectionHeader
        eyebrow="Frozen in time"
        title="Our Memories"
        subtitle="Every photo is a day we would live again."
      />

      <div className="mx-auto max-w-6xl">
        <MemoryNotebook
          photos={photos}
          onAdd={() => setAddOpen(true)}
          onZoomPhoto={setSelectedPhoto}
        />

        <Reveal className="mb-8 flex flex-col items-center gap-5">
          <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Filter photos">
            {['All', ...PHOTO_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={filter === cat}
                onClick={() => setFilter(cat)}
                className={`btn-glass px-4 py-2 text-sm ${
                  filter === cat ? 'border-white/75 bg-white/20 text-white' : ''
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <button type="button" onClick={() => setAddOpen(true)} className="btn-glow">
            <ImagePlus className="size-4" />
            Add a photo
          </button>
        </Reveal>

        {filteredPhotos.length === 0 ? (
          <p className="glass mx-auto max-w-md rounded-3xl px-6 py-10 text-center text-muted-foreground">
            No photos here yet. Be the first to add one.
          </p>
        ) : (
          <ul className="columns-2 gap-3 md:columns-3 md:gap-5">
            {filteredPhotos.map((photo) => (
              <li key={photo.key} className="mb-3 break-inside-avoid md:mb-5">
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(photo)}
                  aria-label={`Open photo: ${photo.caption || photo.category}`}
                  className="glass glass-sheen glass-interactive group block w-full cursor-pointer overflow-hidden rounded-3xl p-1.5 text-left hover:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <div
                    className="relative overflow-hidden rounded-[1.15rem]"
                    style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
                  >
                    <img
                      src={photo.src}
                      alt={photo.caption || `${photo.category} memory`}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/85 via-transparent to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-3 md:p-4">
                      <span className="text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-primary">
                        {photo.category}
                      </span>
                      {photo.caption ? (
                        <p className="mt-1 font-display text-lg leading-tight text-foreground md:text-xl">
                          {photo.caption}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {selectedPhoto ? (
        <LightboxModal
          photo={selectedPhoto}
          onClose={closeLightbox}
          onPrev={() => stepLightbox(-1)}
          onNext={() => stepLightbox(1)}
          hasMultiple={filteredPhotos.length > 1}
        />
      ) : null}

      <AddPhotoModal
        open={addOpen}
        onClose={closeAddModal}
        onAddPhoto={handleAddPhoto}
        onNotify={onNotify}
      />
    </section>
  );
}
