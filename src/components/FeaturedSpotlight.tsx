import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import type { PublicApplicationSummary } from '../types/api';
import { formatAppTypeLabel, getAppAvailabilityLabel } from '../utils/format';
import { trackWebsiteVisit } from '../utils/websiteVisit';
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
      <div className="relative overflow-hidden rounded-3xl border border-[var(--border-edge)] bg-[var(--bg-surface)] px-4 py-5 backdrop-blur-xl sm:px-8 sm:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-48 max-w-2xl rounded-full bg-gradient-to-r from-cyan-500/20 via-indigo-500/15 to-fuchsia-500/15 blur-3xl"
        />
        <div className="relative flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end lg:gap-6">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-edge)] bg-[var(--bg-subtle)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-300 sm:text-[11px]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              Personal Application Studio
            </span>
            <h2 className="mt-3 text-[1.65rem] font-extrabold uppercase leading-[1.1] tracking-tight sm:mt-4 sm:text-4xl lg:text-5xl">
              <span className="studio-heading-gradient">Curated </span>
              <span className="editorial-serif studio-accent-gradient text-[1.12em] font-normal lowercase">
                Apps, Tools
              </span>
              <span className="studio-heading-gradient"> &amp; Web Builds</span>
            </h2>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:mt-3 sm:text-base">
              Download native Android builds, launch live full-stack web apps, and track verified releases in one place.
            </p>
          </div>

          <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
            <Link
              to="/explore"
              className="liquid-btn-primary inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold sm:px-5 sm:text-sm"
            >
              Explore Catalog
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/updates"
              className="liquid-btn-secondary inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-medium sm:text-sm"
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
                className="liquid-btn-secondary inline-flex h-9 w-9 items-center justify-center rounded-full sm:h-8 sm:w-8"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next featured application"
                className="liquid-btn-secondary inline-flex h-9 w-9 items-center justify-center rounded-full sm:h-8 sm:w-8"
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
                className="relative w-full shrink-0 cursor-pointer p-4 sm:p-8"
              >
                <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
                  <div className="flex items-start gap-3.5 sm:gap-5">
                    <AppIcon
                      name={featuredApp.name}
                      iconUrl={featuredApp.iconUrl}
                      size="lg"
                      className="h-16 w-16 rounded-2xl sm:h-24 sm:w-24 sm:rounded-3xl"
                    />
                    <div className="min-w-0 max-w-2xl flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/apps/${featuredApp.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-xl font-bold tracking-tight text-[var(--text-primary)] hover:text-cyan-700 dark:hover:text-cyan-300 sm:text-3xl"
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
                        {featuredApp.productionWebsiteUrl && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-edge)] bg-[var(--bg-subtle)] px-2.5 py-0.5 tabular-nums text-xs font-medium text-[var(--text-secondary)]">
                            <Users className="h-3.5 w-3.5" aria-hidden="true" />
                            {(featuredApp.websiteVisits ?? 0).toLocaleString()}{' '}
                            {(featuredApp.websiteVisits ?? 0) === 1 ? 'user' : 'users'}
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs font-medium text-[var(--text-muted)] sm:text-sm">
                        {featuredApp.categoryName ?? formatAppTypeLabel(featuredApp.applicationType)} ·{' '}
                        {getAppAvailabilityLabel(featuredApp)}
                      </p>

                      {featuredApp.shortDescription && (
                        <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:mt-3 sm:text-base">
                          {featuredApp.shortDescription}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-4">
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

                  <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center lg:shrink-0">
                    <Link
                      to={`/apps/${featuredApp.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="liquid-btn-primary col-span-2 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold sm:col-span-1"
                    >
                      View Application
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    {featuredApp.productionWebsiteUrl && (
                      <a
                        href={featuredApp.productionWebsiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => {
                          e.stopPropagation();
                          trackWebsiteVisit(featuredApp.slug);
                        }}
                        className="liquid-btn-secondary inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold"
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
                      className={`liquid-btn-secondary inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium ${
                        featuredApp.productionWebsiteUrl ? '' : 'col-span-2 sm:col-span-1'
                      }`}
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

        {/* Minimal Carousel Pagination Dots */}
        {count > 1 && (
          <div
            role="tablist"
            aria-label="Featured application slides"
            className="flex items-center justify-center gap-0.5 pb-4 pt-1 sm:gap-1"
          >
            {apps.map((item, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show featured application ${idx + 1}: ${item.name}`}
                  title={item.name}
                  onClick={() => setActiveIndex(idx)}
                  className="inline-flex min-h-[28px] items-center justify-center px-1.5"
                >
                  <span
                    className={`block h-2 rounded-full transition-all duration-300 ${
                      active
                        ? 'w-7 bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 shadow-sm shadow-cyan-500/30'
                        : 'w-2 bg-slate-400/45 hover:bg-cyan-500/70 dark:bg-white/20 dark:hover:bg-white/50'
                    }`}
                  />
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
