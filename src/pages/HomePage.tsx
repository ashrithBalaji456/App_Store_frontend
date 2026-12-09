import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  FolderOpen,
  Layers,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { publicApi } from '../api/publicApi';
import { AppCard } from '../components/AppCard';
import { AppIcon } from '../components/AppIcon';
import { PlatformBadges } from '../components/PlatformBadges';
import { SeoHead } from '../components/SeoHead';
import { EmptyState, ErrorState, LoadingSkeletonGrid } from '../components/StateViews';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import { formatAppTypeLabel, formatDate, getAppAvailabilityLabel } from '../utils/format';

export default function HomePage() {
  const navigate = useNavigate();
  const { isSaved, toggleApp } = useLibrary();
  const toast = useToast();

  const featuredQuery = useQuery({
    queryKey: ['public', 'featured'],
    queryFn: publicApi.getFeaturedApps,
  });

  const appsQuery = useQuery({
    queryKey: ['public', 'apps', 'home'],
    queryFn: () => publicApi.listApps({ page: 0, size: 8, sortBy: 'publishedAt', sortDir: 'desc' }),
  });

  const categoriesQuery = useQuery({
    queryKey: ['public', 'categories'],
    queryFn: publicApi.getCategories,
  });

  const updatesQuery = useQuery({
    queryKey: ['public', 'updates'],
    queryFn: () => publicApi.listAllUpdates(),
  });

  const featuredApp = featuredQuery.data?.[0];
  const recommendedApps = appsQuery.data?.content ?? [];
  const activeCategories = (categoriesQuery.data ?? []).filter((c) => c.publishedAppCount > 0);
  const recentUpdates = (updatesQuery.data ?? [])
    .filter((u) => Boolean(u.latestVersion) || u.webDeployment.live)
    .sort((a, b) => {
      const tA = new Date(a.publishedAt ?? a.webDeployment.deployedAt ?? 0).getTime();
      const tB = new Date(b.publishedAt ?? b.webDeployment.deployedAt ?? 0).getTime();
      return tB - tA;
    })
    .slice(0, 4);

  const isLoadingMain = appsQuery.isLoading && featuredQuery.isLoading;

  return (
    <div className="space-y-12">
      <SeoHead
        title="Ashrith_Store — Personal Application Marketplace"
        description="Discover, download, and update Android, Web, Desktop, and Full-Stack applications built by Ashrith."
        path="/"
      />

      {/* Featured Application Spotlight (only when backend has a featured app) */}
      {featuredApp && (
        <section aria-labelledby="featured-heading">
          <div className="mb-3 flex items-center justify-between">
            <h1
              id="featured-heading"
              className="text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300"
            >
              Featured Application
            </h1>
          </div>

          <div
            onClick={() => navigate(`/apps/${featuredApp.slug}`)}
            className="glass-panel-strong relative cursor-pointer overflow-hidden rounded-3xl p-6 transition-transform duration-200 hover:-translate-y-0.5 sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gradient-to-br from-cyan-400/25 via-indigo-500/20 to-fuchsia-500/20 blur-3xl"
            />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <AppIcon name={featuredApp.name} iconUrl={featuredApp.iconUrl} size="xl" />
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      to={`/apps/${featuredApp.slug}`}
                      className="text-2xl font-bold tracking-tight text-[var(--text-primary)] hover:text-cyan-700 dark:hover:text-cyan-300 sm:text-3xl"
                    >
                      {featuredApp.name}
                    </Link>
                    {featuredApp.currentPublishedVersion && (
                      <span className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-xs font-medium text-cyan-800 dark:text-cyan-200">
                        v{featuredApp.currentPublishedVersion}
                      </span>
                    )}
                    {featuredApp.lastDeploymentStatus === 'SUCCESS' && (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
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

                  <div className="mt-4">
                    <PlatformBadges platforms={featuredApp.supportedPlatforms} />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
                <Link
                  to={`/apps/${featuredApp.slug}`}
                  onClick={(e) => e.stopPropagation()}
                  className="liquid-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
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
                    className="liquid-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold"
                  >
                    Open Website
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const alreadySaved = isSaved(featuredApp.slug);
                    toggleApp({
                      slug: featuredApp.slug,
                      name: featuredApp.name,
                      iconUrl: featuredApp.iconUrl,
                      categoryName: featuredApp.categoryName,
                      applicationType: featuredApp.applicationType,
                      supportedPlatforms: featuredApp.supportedPlatforms,
                    });
                    toast.success(
                      alreadySaved ? 'Removed from Library' : 'Saved to Library',
                      featuredApp.name
                    );
                  }}
                  className="liquid-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium"
                >
                  {isSaved(featuredApp.slug) ? (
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
        </section>
      )}

      {/* Recommended Applications */}
      <section aria-labelledby="recommended-heading">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            {!featuredApp ? (
              <h1 id="recommended-heading" className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                Applications
              </h1>
            ) : (
              <h2 id="recommended-heading" className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
                Recommended Applications
              </h2>
            )}
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Published mobile, web, desktop, and full-stack software
            </p>
          </div>

          <Link
            to="/explore"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-cyan-700 hover:text-cyan-800 dark:text-cyan-300"
          >
            Browse all
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {isLoadingMain ? (
          <LoadingSkeletonGrid count={6} />
        ) : appsQuery.isError ? (
          <ErrorState
            message={(appsQuery.error as Error).message}
            onRetry={() => appsQuery.refetch()}
          />
        ) : recommendedApps.length === 0 ? (
          <EmptyState
            title="No published applications yet"
            description="Applications published through the admin console will appear here automatically."
            action={
              <Link
                to="/admin/login"
                className="liquid-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
              >
                Open Admin Console
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {recommendedApps.map((app) => (
              <AppCard key={app.id} app={app} />
            ))}
          </div>
        )}
      </section>

      {/* Recently Updated */}
      {recentUpdates.length > 0 && (
        <section aria-labelledby="recently-updated-heading">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h2 id="recently-updated-heading" className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
                Recently Updated
              </h2>
              <p className="mt-0.5 text-sm text-[var(--text-muted)]">
                Latest published releases and verified production deployments
              </p>
            </div>
            <Link
              to="/updates"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-cyan-700 hover:text-cyan-800 dark:text-cyan-300"
            >
              Update Center
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="glass-panel divide-y divide-[var(--border-edge)] overflow-hidden rounded-2xl">
            {recentUpdates.map((item) => {
              const effectiveDate = item.publishedAt ?? item.webDeployment.deployedAt;
              return (
                <Link
                  key={item.applicationId}
                  to={`/apps/${item.slug}`}
                  className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-white/40 dark:hover:bg-white/5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[var(--text-primary)]">{item.name}</span>
                      {item.latestVersion && (
                        <span className="rounded-lg border border-cyan-500/25 bg-cyan-500/10 px-2 py-0.5 font-mono text-xs text-cyan-800 dark:text-cyan-200">
                          v{item.latestVersion}
                        </span>
                      )}
                      {item.webDeployment.live && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                          Production Live
                        </span>
                      )}
                    </div>
                    <p className="mt-1 truncate text-sm text-[var(--text-secondary)]">
                      {item.releaseNotes || formatAppTypeLabel(item.applicationType)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 text-xs text-[var(--text-muted)]">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{formatDate(effectiveDate)}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Explore Categories */}
      {activeCategories.length > 0 && (
        <section aria-labelledby="categories-heading">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id="categories-heading" className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              Explore Categories
            </h2>
            <Link
              to="/categories"
              className="inline-flex items-center gap-1 text-sm font-semibold text-cyan-700 hover:text-cyan-800 dark:text-cyan-300"
            >
              All categories
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {activeCategories.map((cat) => (
              <Link
                key={cat.id}
                to={`/explore?category=${encodeURIComponent(cat.slug)}`}
                className="glass-card flex items-center justify-between rounded-2xl px-4 py-3.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <FolderOpen className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                  <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {cat.name}
                  </span>
                </div>
                <span className="ml-2 shrink-0 rounded-lg bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium tabular-nums text-[var(--text-muted)]">
                  {cat.publishedAppCount}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Browse All Catalog CTA */}
      <section className="glass-panel flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <div className="rounded-xl bg-gradient-to-br from-cyan-500/20 to-indigo-500/25 p-2.5 text-cyan-700 dark:text-cyan-300">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Explore the complete Ashrith_Store catalog
            </h2>
            <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
              Filter by platform, application type, or category to find specific tools and releases.
            </p>
          </div>
        </div>

        <Link
          to="/explore"
          className="liquid-btn-primary inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
        >
          Browse All Applications
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
