import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, BookmarkX, CheckCircle2, Compass, Info, Sparkles } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../api/publicApi';
import { AppIcon } from '../components/AppIcon';
import { PlatformBadges } from '../components/PlatformBadges';
import { SeoHead } from '../components/SeoHead';
import { EmptyState, ErrorState } from '../components/StateViews';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import type { AppUpdateInfoResponse } from '../types/api';
import { formatDate } from '../utils/format';

export default function LibraryPage() {
  const { items, removeApp, updateNotedVersion } = useLibrary();
  const toast = useToast();

  const checkPayload = useMemo(
    () => items.map((item) => ({ slug: item.slug, installedVersion: item.notedVersion })),
    [items]
  );

  const updatesQuery = useQuery({
    queryKey: ['public', 'library-updates', checkPayload],
    queryFn: () => publicApi.checkBatchUpdates(checkPayload),
    enabled: items.length > 0,
  });

  const updateMap = useMemo(() => {
    const map = new Map<string, AppUpdateInfoResponse>();
    for (const entry of updatesQuery.data ?? []) {
      map.set(entry.slug, entry);
    }
    return map;
  }, [updatesQuery.data]);

  return (
    <div className="space-y-6">
      <SeoHead
        title="My Library"
        description="Your saved Ashrith_Store applications and tracked release versions."
        path="/library"
      />

      <div className="border-b border-[var(--border-edge)] pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          My Library
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Applications saved in this browser for quick access and update tracking
        </p>
      </div>

      <div className="glass-panel flex items-start gap-2.5 rounded-2xl px-4 py-3 text-xs text-[var(--text-secondary)]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
        <p>
          Saved applications are stored locally in your browser. Ashrith_Store does not scan your
          device for installed apps; optionally enter the version you installed below to check if a
          newer release is available.
        </p>
      </div>

      {updatesQuery.isError && (
        <ErrorState
          title="Could not check latest versions"
          message={(updatesQuery.error as Error).message}
          onRetry={() => updatesQuery.refetch()}
        />
      )}

      {items.length === 0 ? (
        <EmptyState
          title="Your library is empty"
          description="Save applications from the storefront to keep track of new versions and quick launch links."
          action={
            <Link
              to="/explore"
              className="liquid-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              Explore Apps
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const liveInfo = updateMap.get(item.slug);
            const hasNewer = Boolean(liveInfo?.updateAvailable);

            return (
              <article
                key={item.slug}
                className="glass-card flex flex-col gap-4 rounded-2xl p-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex items-start gap-4">
                  <Link to={`/apps/${item.slug}`} className="shrink-0">
                    <AppIcon name={item.name} iconUrl={item.iconUrl} size="md" />
                  </Link>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/apps/${item.slug}`}
                        className="text-base font-semibold text-[var(--text-primary)] hover:text-cyan-700 dark:hover:text-cyan-300"
                      >
                        {item.name}
                      </Link>
                      {liveInfo?.latestVersion && (
                        <span className="rounded-lg border border-cyan-500/25 bg-cyan-500/10 px-2 py-0.5 font-mono text-xs text-cyan-800 dark:text-cyan-200">
                          Latest: v{liveInfo.latestVersion}
                        </span>
                      )}
                      {hasNewer && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          Update available
                        </span>
                      )}
                      {item.notedVersion && liveInfo?.latestVersion && !hasNewer && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Up to date
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <PlatformBadges platforms={item.supportedPlatforms} max={3} />
                      <span className="text-xs text-[var(--text-muted)]">
                        Saved {formatDate(item.savedAt)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <label className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                    <span>Your version:</span>
                    <input
                      type="text"
                      value={item.notedVersion ?? ''}
                      onChange={(e) => updateNotedVersion(item.slug, e.target.value)}
                      placeholder="e.g. 1.0.0"
                      aria-label={`Noted installed version for ${item.name}`}
                      className="glass-input h-9 w-24 rounded-full px-3 font-mono text-xs"
                    />
                  </label>

                  {liveInfo?.webDeployment.productionWebsiteUrl && (
                    <a
                      href={liveInfo.webDeployment.productionWebsiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="liquid-btn-secondary inline-flex min-h-[38px] items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold"
                    >
                      Open
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}

                  <Link
                    to={`/apps/${item.slug}`}
                    className="liquid-btn-primary inline-flex min-h-[38px] items-center rounded-full px-4 py-1.5 text-xs font-semibold"
                  >
                    {hasNewer ? 'Get Update' : 'Details'}
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      removeApp(item.slug);
                      toast.info('Removed from Library', item.name);
                    }}
                    aria-label={`Remove ${item.name} from library`}
                    className="liquid-btn-secondary inline-flex min-h-[38px] items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium hover:border-rose-400/50 hover:text-rose-600 dark:hover:text-rose-400"
                  >
                    <BookmarkX className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
