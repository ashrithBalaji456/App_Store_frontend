import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, CheckCircle2, Download, RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../api/publicApi';
import { SeoHead } from '../components/SeoHead';
import { MarkdownContent } from '../components/MarkdownContent';
import { EmptyState, ErrorState, LoadingSkeletonGrid } from '../components/StateViews';
import type { ApplicationType } from '../types/api';
import { formatAppTypeLabel, formatDateTime } from '../utils/format';
import { trackWebsiteVisit } from '../utils/websiteVisit';

type UpdateFilter = 'ALL' | 'ANDROID' | 'WEB' | 'DESKTOP';

export default function UpdateCenterPage() {
  const [filter, setFilter] = useState<UpdateFilter>('ALL');

  const updatesQuery = useQuery({
    queryKey: ['public', 'updates', 'all'],
    queryFn: () => publicApi.listAllUpdates(),
  });

  const entries = useMemo(() => {
    const raw = updatesQuery.data ?? [];
    const realUpdates = raw.filter((item) => Boolean(item.latestVersion) || item.webDeployment.live);

    const filtered = realUpdates.filter((item) => {
      if (filter === 'ALL') return true;
      if (filter === 'ANDROID') return item.applicationType === 'ANDROID_APPLICATION';
      if (filter === 'WEB') {
        return (
          item.applicationType === 'WEB_APPLICATION' ||
          item.applicationType === 'FULL_STACK_APPLICATION'
        );
      }
      if (filter === 'DESKTOP') return item.applicationType === 'DESKTOP_APPLICATION';
      return true;
    });

    return filtered.sort((a, b) => {
      const tA = new Date(a.publishedAt ?? a.webDeployment.deployedAt ?? 0).getTime();
      const tB = new Date(b.publishedAt ?? b.webDeployment.deployedAt ?? 0).getTime();
      return tB - tA;
    });
  }, [updatesQuery.data, filter]);

  const filterTabs: { id: UpdateFilter; label: string }[] = [
    { id: 'ALL', label: 'All updates' },
    { id: 'ANDROID', label: 'Android updates' },
    { id: 'WEB', label: 'Web application updates' },
    { id: 'DESKTOP', label: 'Desktop application updates' },
  ];

  const getTypeBadge = (type: ApplicationType) => formatAppTypeLabel(type);

  return (
    <div className="space-y-6">
      <SeoHead
        title="Update Center"
        description="Track latest published releases and confirmed production deployments on Ashrith_Store."
        path="/updates"
      />

      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-edge)] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Update Center
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Published application releases and verified production deployments
          </p>
        </div>
        <button
          type="button"
          onClick={() => updatesQuery.refetch()}
          disabled={updatesQuery.isFetching}
          className="liquid-btn-secondary inline-flex items-center gap-1.5 self-start rounded-xl px-3.5 py-2 text-xs font-semibold sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${updatesQuery.isFetching ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter updates by platform"
        className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap"
      >
        {filterTabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                active ? 'liquid-btn-primary' : 'liquid-btn-secondary'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {updatesQuery.isLoading ? (
        <LoadingSkeletonGrid count={4} />
      ) : updatesQuery.isError ? (
        <ErrorState
          message={(updatesQuery.error as Error).message}
          onRetry={() => updatesQuery.refetch()}
        />
      ) : entries.length === 0 ? (
        <EmptyState
          title="No published updates in this view"
          description="Only published releases and confirmed successful production deployments appear here."
        />
      ) : (
        <div className="glass-panel divide-y divide-[var(--border-edge)] overflow-hidden rounded-2xl">
          {entries.map((item) => {
            const effectiveDate = item.publishedAt ?? item.webDeployment.deployedAt;
            const hasAssets = item.downloadAssets.length > 0;
            const webUrl = item.webDeployment.productionWebsiteUrl ?? item.webDeployment.deploymentUrl;

            return (
              <article
                key={item.applicationId}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/apps/${item.slug}`}
                      className="text-base font-semibold text-[var(--text-primary)] hover:text-cyan-700 dark:hover:text-cyan-300"
                    >
                      {item.name}
                    </Link>

                    {item.latestVersion && (
                      <span className="rounded-lg border border-cyan-500/25 bg-cyan-500/10 px-2 py-0.5 font-mono text-xs font-medium text-cyan-800 dark:text-cyan-200">
                        v{item.latestVersion}
                      </span>
                    )}

                    {item.webDeployment.live && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Live
                        {item.webDeployment.deployedCommitSha && (
                          <span className="font-mono">
                            ({item.webDeployment.deployedCommitSha.slice(0, 7)})
                          </span>
                        )}
                      </span>
                    )}

                    <span className="text-xs text-[var(--text-muted)]">
                      {getTypeBadge(item.applicationType)}
                    </span>
                  </div>

                  <p className="text-xs text-[var(--text-muted)]">
                    Updated {formatDateTime(effectiveDate)}
                  </p>

                  {item.releaseNotes ? (
                    <MarkdownContent content={item.releaseNotes} className="pt-1" />
                  ) : item.webDeployment.live ? (
                    <p className="text-sm text-[var(--text-secondary)]">
                      Confirmed production deployment live.
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2 pt-1 sm:pt-0">
                  {hasAssets && (
                    <Link
                      to={`/apps/${item.slug}`}
                      className="liquid-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Download
                    </Link>
                  )}
                  {webUrl && (
                    <a
                      href={webUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackWebsiteVisit(item.slug)}
                      className="liquid-btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                    >
                      Open Website
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
