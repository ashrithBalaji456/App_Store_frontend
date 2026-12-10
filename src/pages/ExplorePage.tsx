import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, FilterX, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { publicApi } from '../api/publicApi';
import { AppCard } from '../components/AppCard';
import { GlassSelect } from '../components/GlassSelect';
import { SeoHead } from '../components/SeoHead';
import { EmptyState, ErrorState, LoadingSkeletonGrid } from '../components/StateViews';
import { useDebounce } from '../hooks/useDebounce';
import type { ApplicationType, Platform } from '../types/api';

const PLATFORMS: { value: string; label: string }[] = [
  { value: '', label: 'All platforms' },
  { value: 'ANDROID', label: 'Android' },
  { value: 'WEB', label: 'Web' },
  { value: 'WINDOWS', label: 'Windows' },
  { value: 'MACOS', label: 'macOS' },
  { value: 'LINUX', label: 'Linux' },
  { value: 'CROSS_PLATFORM', label: 'Cross-platform' },
];

const APP_TYPES: { value: string; label: string }[] = [
  { value: '', label: 'All types' },
  { value: 'ANDROID_APPLICATION', label: 'Android application' },
  { value: 'WEB_APPLICATION', label: 'Web application' },
  { value: 'DESKTOP_APPLICATION', label: 'Desktop application' },
  { value: 'FULL_STACK_APPLICATION', label: 'Full-stack application' },
  { value: 'OTHER', label: 'Other' },
];

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get('q') ?? '';
  const category = searchParams.get('category') ?? '';
  const platform = (searchParams.get('platform') as Platform | '') ?? '';
  const type = (searchParams.get('type') as ApplicationType | '') ?? '';
  const sort = searchParams.get('sort') ?? 'recent';
  const page = Math.max(0, Number(searchParams.get('page') ?? '0') || 0);

  const [inputQuery, setInputQuery] = useState(urlQuery);
  const debouncedQuery = useDebounce(inputQuery, 300);

  useEffect(() => {
    setInputQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    if (debouncedQuery !== urlQuery) {
      const next = new URLSearchParams(searchParams);
      if (debouncedQuery.trim()) {
        next.set('q', debouncedQuery.trim());
      } else {
        next.delete('q');
      }
      next.delete('page');
      setSearchParams(next, { replace: true });
    }
  }, [debouncedQuery, urlQuery, searchParams, setSearchParams]);

  const categoriesQuery = useQuery({
    queryKey: ['public', 'categories'],
    queryFn: publicApi.getCategories,
  });

  const sortConfig: { sortBy: 'publishedAt' | 'name' | 'totalDownloads'; sortDir: 'asc' | 'desc' } =
    sort === 'alpha'
      ? { sortBy: 'name', sortDir: 'asc' }
      : sort === 'popular'
        ? { sortBy: 'totalDownloads', sortDir: 'desc' }
        : { sortBy: 'publishedAt', sortDir: 'desc' };

  const appsQuery = useQuery({
    queryKey: ['public', 'apps', 'explore', { q: urlQuery, category, platform, type, sort, page }],
    queryFn: () =>
      publicApi.listApps({
        q: urlQuery,
        category: category || undefined,
        platform: platform || undefined,
        type: type || undefined,
        page,
        size: 12,
        sortBy: sortConfig.sortBy,
        sortDir: sortConfig.sortDir,
      }),
  });

  const hasAnyDownloads = (appsQuery.data?.content ?? []).some((app) => app.totalDownloads > 0);
  const hasFilters = Boolean(urlQuery || category || platform || type || sort !== 'recent');

  const categoryOptions = [
    { value: '', label: 'All categories' },
    ...(categoriesQuery.data ?? []).map((cat) => ({ value: cat.slug, label: cat.name })),
  ];

  const sortOptions = [
    { value: 'recent', label: 'Recently updated' },
    { value: 'alpha', label: 'Alphabetical' },
    ...(hasAnyDownloads || sort === 'popular'
      ? [{ value: 'popular', label: 'Most downloaded' }]
      : []),
  ];

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const resetFilters = () => {
    setInputQuery('');
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="space-y-6">
      <SeoHead
        title="Explore Applications"
        description="Search and filter Android, Web, Desktop, and Full-Stack applications on Ashrith_Store."
        path="/explore"
      />

      <div className="border-b border-[var(--border-edge)] pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Explore Applications
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Search across published releases, websites, and developer tools
        </p>
      </div>

      {/* Category Pill Rail */}
      {(categoriesQuery.data?.length ?? 0) > 0 && (
        <div
          role="region"
          aria-label="Filter by category"
          className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1"
        >
          <button
            type="button"
            onClick={() => updateParam('category', '')}
            aria-pressed={category === ''}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              category === ''
                ? 'liquid-btn-primary'
                : 'liquid-btn-secondary text-[var(--text-secondary)]'
            }`}
          >
            All
          </button>
          {(categoriesQuery.data ?? []).map((cat) => {
            const active = category === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => updateParam('category', active ? '' : cat.slug)}
                aria-pressed={active}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'liquid-btn-primary'
                    : 'liquid-btn-secondary text-[var(--text-secondary)]'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Filter Bar */}
      <div className="glass-panel relative z-30 grid grid-cols-1 gap-3 rounded-3xl p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative sm:col-span-2 lg:col-span-2">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Search by name or description..."
            aria-label="Search applications"
            className="glass-input h-10 w-full rounded-2xl pl-9 pr-3 text-sm"
          />
        </div>

        <GlassSelect
          ariaLabel="Filter by category"
          value={category}
          onChange={(val) => updateParam('category', val)}
          options={categoryOptions}
        />

        <GlassSelect
          ariaLabel="Filter by platform"
          value={platform}
          onChange={(val) => updateParam('platform', val)}
          options={PLATFORMS}
        />

        <div className="grid grid-cols-1 gap-3 sm:col-span-2 sm:grid-cols-2 lg:col-span-2">
          <GlassSelect
            ariaLabel="Filter by application type"
            value={type}
            onChange={(val) => updateParam('type', val)}
            options={APP_TYPES}
            className="min-w-0 flex-1"
          />

          <GlassSelect
            ariaLabel="Sort applications"
            value={sort}
            onChange={(val) => updateParam('sort', val)}
            options={sortOptions}
            className="min-w-0 flex-1"
          />
        </div>
      </div>

      {/* Active Result Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
        <span>
          {appsQuery.data
            ? `${appsQuery.data.totalElements} ${appsQuery.data.totalElements === 1 ? 'application' : 'applications'} found`
            : 'Loading catalog...'}
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 font-semibold text-cyan-700 hover:text-cyan-800 dark:text-cyan-300"
          >
            <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
            Clear filters
          </button>
        )}
      </div>

      {/* Results */}
      {appsQuery.isLoading ? (
        <LoadingSkeletonGrid count={8} />
      ) : appsQuery.isError ? (
        <ErrorState message={(appsQuery.error as Error).message} onRetry={() => appsQuery.refetch()} />
      ) : appsQuery.data && appsQuery.data.content.length === 0 ? (
        <EmptyState
          title="No matching applications"
          description="Try adjusting your search keywords or clearing active filters."
          action={
            hasFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="liquid-btn-secondary rounded-xl px-4 py-2 text-sm font-medium"
              >
                Reset all filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {appsQuery.data?.content.map((app) => (
              <AppCard key={app.id} app={app} />
            ))}
          </div>

          {appsQuery.data && appsQuery.data.totalPages > 1 && (
            <nav
              aria-label="Catalog pagination"
              className="flex items-center justify-between border-t border-[var(--border-edge)] pt-5"
            >
              <button
                type="button"
                disabled={appsQuery.data.first}
                onClick={() => updateParam('page', String(page - 1))}
                className="liquid-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </button>
              <span className="text-xs font-medium text-[var(--text-muted)]">
                Page {appsQuery.data.page + 1} of {appsQuery.data.totalPages}
              </span>
              <button
                type="button"
                disabled={appsQuery.data.last}
                onClick={() => updateParam('page', String(page + 1))}
                className="liquid-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
