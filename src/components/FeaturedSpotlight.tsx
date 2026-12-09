import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import type { PublicApplicationSummary } from '../types/api';
import { formatAppTypeLabel, getAppAvailabilityLabel } from '../utils/format';
import { AppIcon } from './AppIcon';
import { PlatformBadges } from './PlatformBadges';

const AUTO_SCROLL_INTERVAL_MS = 5000;

export function FeaturedSpotlight({ apps }: { apps: PublicApplicationSummary[] }) {
  const navigate = useNavigate();
  const { isSaved, toggleApp } = useLibrary();
  const toast = useToast();

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const count = apps.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (count <= 1 || isPaused) return;
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, AUTO_SCROLL_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [count, isPaused]);

  if (count === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="featured-heading"
      aria-roledescription="carousel"
      className="space-y-6"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
    >
      {/* Editorial Motion Display Hero */}
      <div className="relative overflow-hidden rounded-3xl border border-[var(--border-edge)] bg-[var(--bg-surface)] px-5 py-7 backdrop-blur-xl sm:px-8 sm:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-48 max-w-2xl rounded-full bg-gradient-to-r from-cyan-500/20 via-indigo-500/15 to-fuchsia-500/15 blur-3xl"
        />
        <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-edge)] bg-[var(--bg-subtle)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-700 dark:text-cyan-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              Personal Application Studio
            </span>
            <h2 className="mt-4 text-3xl font-extrabold uppercase leading-[1.06] tracking-tight sm:text-5xl">
              <span className="studio-heading-gradient">Curated </span>
              <span className="editorial-serif studio-accent-gradient text-[1.12em] font-normal lowercase">
                Apps, Tools
              </span>
              <span className="studio-heading-gradient"> &amp; Web Builds</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Download native Android builds, launch live full-stack web apps, and track verified releases in one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/explore"
              className="liquid-btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
            >
              Explore Catalog
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/updates"
              className="liquid-btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium"
            >
              Release Notes
            </Link>
          </div>
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h1
              id="featured-heading"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-300"
            >
              {count > 1 ? 'Featured Applications' : 'Featured Application'}
            </h1>
            {count > 1 && (
              <span className="rounded-full border border-[var(--border-edge)] bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--text-muted)]">
                {safeIndex + 1} / {count}
              </span>
            )}
          </div>

          {count > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous featured application"
                className="liquid-btn-secondary inline-flex h-8 w-8 items-center justify-center rounded-full"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next featured application"
                className="liquid-btn-secondary inline-flex h-8 w-8 items-center justify-center rounded-full"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <div
          className="glass-panel-strong relative overflow-hidden rounded-3xl shadow-xl shadow-black/10 dark:shadow-black/50"
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const startX = touchStartXRef.current;
          const endX = e.changedTouches[0]?.clientX ?? null;
          touchStartXRef.current = null;
          if (startX === null || endX === null) return;
          const delta = endX - startX;
          if (Math.abs(delta) > 40) {
            if (delta < 0) goNext();
            else goPrev();
          }
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gradient-to-br from-cyan-400/25 via-indigo-500/20 to-fuchsia-500/20 blur-3xl"
        />

        {/* Smooth GPU-composited horizontal track */}
        <div
          className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          style={{ transform: `translateX(-${safeIndex * 100}%)` }}
        >
          {apps.map((featuredApp) => {
            const saved = isSaved(featuredApp.slug);
            return (
              <div
                key={featuredApp.id}
                onClick={() => navigate(`/apps/${featuredApp.slug}`)}
                className="relative w-full shrink-0 cursor-pointer p-6 sm:p-8"
              >
                <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                    <AppIcon name={featuredApp.name} iconUrl={featuredApp.iconUrl} size="xl" />
                    <div className="max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                          to={`/apps/${featuredApp.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-2xl font-bold tracking-tight text-[var(--text-primary)] hover:text-cyan-700 dark:hover:text-cyan-300 sm:text-3xl"
                        >
                          {featuredApp.name}
                        </Link>
                        {featuredApp.currentPublishedVersion && (
                          <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-xs font-medium text-cyan-800 dark:text-cyan-200">
                            v{featuredApp.currentPublishedVersion}
                          </span>
                        )}
                        {featuredApp.lastDeploymentStatus === 'SUCCESS' && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Live Deployment
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-sm font-medium text-[var(--text-muted)]">
                        {featuredApp.categoryName ?? formatAppTypeLabel(featuredApp.applicationType)} ·{' '}
                        {getAppAvailabilityLabel(featuredApp)}
                      </p>

                      {featuredApp.shortDescription && (
                        <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
                          {featuredApp.shortDescription}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <PlatformBadges platforms={featuredApp.supportedPlatforms} />
                        {featuredApp.tags?.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-[var(--border-edge)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-muted)]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
                    <Link
                      to={`/apps/${featuredApp.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="liquid-btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
                    >
                      View Application
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    {featuredApp.productionWebsiteUrl && (
                      <a
                        href={featuredApp.productionWebsiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="liquid-btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold"
                      >
                        Open Website
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleApp({
                          slug: featuredApp.slug,
                          name: featuredApp.name,
                          iconUrl: featuredApp.iconUrl,
                          categoryName: featuredApp.categoryName,
                          applicationType: featuredApp.applicationType,
                          supportedPlatforms: featuredApp.supportedPlatforms,
                        });
                        toast.success(
                          saved ? 'Removed from Library' : 'Saved to Library',
                          featuredApp.name
                        );
                      }}
                      className="liquid-btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium"
                    >
                      {saved ? (
                        <>
                          <BookmarkCheck className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                          Saved
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-4 w-4" aria-hidden="true" />
                          Save
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Featured App Switcher Strip with Mini Icons & Summaries */}
        {count > 1 && (
          <div className="flex gap-2.5 overflow-x-auto border-t border-[var(--border-edge)] bg-[var(--bg-subtle)] px-4 py-3 sm:px-6">
            {apps.map((item, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-current={active ? 'true' : undefined}
                  className={`group flex min-w-[200px] max-w-[270px] shrink-0 items-center gap-2.5 rounded-2xl border px-3 py-2 text-left transition-all ${
                    active
                      ? 'border-cyan-500/45 bg-[var(--bg-surface-strong)] shadow-sm ring-1 ring-cyan-500/25 dark:border-white/25 dark:bg-white/10 dark:ring-white/15'
                      : 'border-transparent hover:border-[var(--border-edge)] hover:bg-[var(--bg-surface)]'
                  }`}
                >
                  <AppIcon name={item.name} iconUrl={item.iconUrl} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`truncate text-xs font-semibold ${
                          active ? 'text-cyan-700 dark:text-white' : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {item.name}
                      </span>
                    </div>
                    <p className="truncate text-[11px] text-[var(--text-muted)]">
                      {item.shortDescription || item.categoryName || formatAppTypeLabel(item.applicationType)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
      </div>
    </section>
  );
}
