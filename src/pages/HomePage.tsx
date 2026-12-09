import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import { publicApi } from '../api/publicApi';
import { AppCard } from '../components/AppCard';
import { FeaturedSpotlight } from '../components/FeaturedSpotlight';
import { SeoHead } from '../components/SeoHead';
import { EmptyState, ErrorState, LoadingSkeletonGrid } from '../components/StateViews';

export default function HomePage() {
  const featuredQuery = useQuery({
    queryKey: ['public', 'featured'],
    queryFn: publicApi.getFeaturedApps,
  });

  const appsQuery = useQuery({
    queryKey: ['public', 'apps', 'home'],
    queryFn: () => publicApi.listApps({ page: 0, size: 8, sortBy: 'publishedAt', sortDir: 'desc' }),
  });

  const featuredApps = featuredQuery.data ?? [];
  const hasFeatured = featuredApps.length > 0;
  const recommendedApps = appsQuery.data?.content ?? [];

  const isLoadingMain = appsQuery.isLoading && featuredQuery.isLoading;

  return (
    <div className="space-y-12">
      <SeoHead
        title="Ashrith_Store — Personal Application Marketplace"
        description="Discover, download, and update Android, Web, Desktop, and Full-Stack applications built by Ashrith."
        path="/"
      />

      {/* Featured Applications Auto-Scroll Spotlight */}
      <FeaturedSpotlight apps={featuredApps} />

      {/* Recommended Applications */}
      <section aria-labelledby="recommended-heading">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            {!hasFeatured ? (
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {recommendedApps.map((app) => (
              <AppCard key={app.id} app={app} />
            ))}
          </div>
        )}
      </section>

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
