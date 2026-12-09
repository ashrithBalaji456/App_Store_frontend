import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { ScreenshotResponse } from '../types/api';
import { formatPlatformLabel } from '../utils/format';

export function ScreenshotGallery({
  appName,
  screenshots,
}: {
  appName: string;
  screenshots: ScreenshotResponse[];
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const close = useCallback(() => setActiveIndex(null), []);
  const prev = useCallback(() => {
    setActiveIndex((idx) => (idx === null ? null : (idx - 1 + screenshots.length) % screenshots.length));
  }, [screenshots.length]);
  const next = useCallback(() => {
    setActiveIndex((idx) => (idx === null ? null : (idx + 1) % screenshots.length));
  }, [screenshots.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, close, prev, next]);

  if (!screenshots || screenshots.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="screenshots-heading">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="screenshots-heading" className="text-lg font-semibold text-[var(--text-primary)]">
          Screenshots
        </h2>
        <span className="text-xs text-[var(--text-muted)]">
          {screenshots.length} {screenshots.length === 1 ? 'image' : 'images'}
        </span>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory">
        {screenshots.map((shot, idx) => (
            <button
              key={shot.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View screenshot ${idx + 1}${shot.caption ? `: ${shot.caption}` : ''}`}
              className="glass-card group relative flex w-fit shrink-0 snap-start flex-col overflow-hidden rounded-2xl text-left"
            >
              <img
                src={shot.imageUrl}
                alt={shot.caption ?? `${appName} screenshot ${idx + 1}`}
                loading="lazy"
                className="block h-72 w-auto max-w-[78vw] object-contain transition-transform duration-200 group-hover:scale-[1.02] sm:h-80 sm:max-w-[360px]"
              />
              <span className="absolute right-2.5 top-2.5 rounded-lg bg-slate-900/65 p-1.5 text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100">
                <Expand className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              {(shot.caption || shot.platform) && (
                <div className="w-0 min-w-full border-t border-[var(--border-edge)] px-3 py-2 text-xs text-[var(--text-secondary)]">
                  {shot.caption && <span className="block truncate">{shot.caption}</span>}
                  {shot.platform && (
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {formatPlatformLabel(shot.platform)}
                    </span>
                  )}
                </div>
              )}
            </button>
        ))}
      </div>

      {activeIndex !== null && screenshots[activeIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Screenshot viewer"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xl"
          onClick={close}
        >
          <div
            className="relative flex max-h-[90vh] max-w-5xl flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close screenshot viewer"
              className="absolute -top-11 right-0 rounded-xl bg-white/15 p-2 text-white backdrop-blur-md hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative flex items-center justify-center">
              {screenshots.length > 1 && (
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous screenshot"
                  className="mr-2 rounded-full bg-white/15 p-2.5 text-white backdrop-blur-md hover:bg-white/25"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              <img
                src={screenshots[activeIndex].imageUrl}
                alt={screenshots[activeIndex].caption ?? `${appName} screenshot ${activeIndex + 1}`}
                className="max-h-[78vh] max-w-[85vw] rounded-2xl object-contain shadow-2xl"
              />

              {screenshots.length > 1 && (
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next screenshot"
                  className="ml-2 rounded-full bg-white/15 p-2.5 text-white backdrop-blur-md hover:bg-white/25"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            <div className="mt-3 text-center text-sm text-slate-200">
              {screenshots[activeIndex].caption ?? `${appName} — ${activeIndex + 1} of ${screenshots.length}`}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
