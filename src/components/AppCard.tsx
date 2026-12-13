import { ArrowUpRight, CheckCircle2, Download, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import type { PublicApplicationSummary } from '../types/api';
import { formatAppTypeLabel, getAppAvailabilityLabel } from '../utils/format';
import { trackWebsiteVisit } from '../utils/websiteVisit';
import { AppIcon } from './AppIcon';
import { PlatformBadges } from './PlatformBadges';

export function AppCard({ app }: { app: PublicApplicationSummary }) {
  const navigate = useNavigate();
  const hasDownload =
    app.androidDownloadAvailable || app.windowsDownloadAvailable || app.otherDownloadAvailable;
  const availability = getAppAvailabilityLabel(app);
  const isLiveWeb = app.lastDeploymentStatus === 'SUCCESS';

  const openDetails = () => navigate(`/apps/${app.slug}`);

  return (
    <article
      onClick={openDetails}
      className="glass-card group relative flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-3xl p-5"
    >
      <div>
        <div className="flex items-start gap-3.5">
          <Link to={`/apps/${app.slug}`} onClick={(e) => e.stopPropagation()} className="shrink-0">
            <AppIcon name={app.name} iconUrl={app.iconUrl} size="md" />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <Link
                to={`/apps/${app.slug}`}
                onClick={(e) => e.stopPropagation()}
                className="text-base font-semibold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-cyan-700 dark:group-hover:text-cyan-300"
              >
                {app.name}
              </Link>
              {app.currentPublishedVersion && (
                <span className="shrink-0 rounded-lg border border-cyan-500/25 bg-cyan-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-cyan-800 dark:text-cyan-200">
                  v{app.currentPublishedVersion}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs font-medium text-[var(--text-muted)]">
              {app.categoryName ?? formatAppTypeLabel(app.applicationType)}
            </p>
          </div>
        </div>

        <p className="mt-3.5 text-sm leading-relaxed text-[var(--text-secondary)]">
          {app.shortDescription || formatAppTypeLabel(app.applicationType)}
        </p>

        <div className="mt-4">
          <PlatformBadges platforms={app.supportedPlatforms} max={3} />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-[var(--border-edge)] pt-3.5">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
          {isLiveWeb ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Live
            </span>
          ) : (
            <span>{availability}</span>
          )}
          {app.productionWebsiteUrl && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 tabular-nums text-[11px] text-[var(--text-secondary)]">
              <Users className="h-3 w-3" aria-hidden="true" />
              {(app.websiteVisits ?? 0).toLocaleString()} {(app.websiteVisits ?? 0) === 1 ? 'user' : 'users'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {app.productionWebsiteUrl && !hasDownload && (
            <a
              href={app.productionWebsiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                e.stopPropagation();
                trackWebsiteVisit(app.slug);
              }}
              className="liquid-btn-secondary inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold"
            >
              Open
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
          <Link
            to={`/apps/${app.slug}`}
            onClick={(e) => e.stopPropagation()}
            className="liquid-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold"
          >
            {hasDownload ? (
              <>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Get
              </>
            ) : (
              'View'
            )}
          </Link>
        </div>
      </div>
    </article>
  );
}
