import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CheckCircle2, Download, FileEdit, Layers, Plus, Users, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { SeoHead } from '../../components/SeoHead';
import { ErrorState } from '../../components/StateViews';
import { formatDateTime, formatPlatformLabel } from '../../utils/format';

export default function AdminDashboardPage() {
  const statsQuery = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: adminApi.getDashboardStats,
  });

  const appsQuery = useQuery({
    queryKey: ['admin', 'apps', 'overview'],
    queryFn: () => adminApi.listApps({ page: 0, size: 50 }),
  });

  const deploymentsQuery = useQuery({
    queryKey: ['admin', 'deployments', 'recent'],
    queryFn: () => adminApi.listAllDeployments(0, 6),
  });

  const downloadsQuery = useQuery({
    queryKey: ['admin', 'downloads', 'recent'],
    queryFn: () => adminApi.getGlobalDownloadStats(6),
  });

  const stats = statsQuery.data;
  const apps = appsQuery.data?.content ?? [];
  const pendingUpdates = apps.filter(
    (app) =>
      app.latestAvailableVersion &&
      app.latestAvailableVersion !== app.currentPublishedVersion
  );

  return (
    <div className="space-y-8">
      <SeoHead
        title="Admin Overview"
        description="Ashrith_Store Administrator Dashboard"
        path="/admin"
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Real-time catalog metrics, recent deployments, and pending releases
          </p>
        </div>

        <Link
          to="/admin/apps/new"
          className="liquid-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Application
        </Link>
      </div>

      {statsQuery.isError ? (
        <ErrorState message={(statsQuery.error as Error).message} onRetry={() => statsQuery.refetch()} />
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <StatCard
            label="Published Apps"
            value={stats?.publishedApplications ?? 0}
            sub={`${stats?.totalApplications ?? 0} total in catalog`}
            icon={<Layers className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />}
          />
          <StatCard
            label="Draft Apps"
            value={stats?.draftApplications ?? 0}
            sub={`${stats?.archivedApplications ?? 0} archived`}
            icon={<FileEdit className="h-4 w-4 text-amber-600 dark:text-amber-400" />}
          />
          <StatCard
            label="Total Downloads"
            value={stats?.totalDownloads ?? 0}
            sub={`${stats?.totalAssets ?? 0} downloadable assets`}
            icon={<Download className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />}
          />
          <StatCard
            label="Website Users"
            value={stats?.totalWebsiteVisits ?? 0}
            sub="Total website open clicks"
            icon={<Users className="h-4 w-4 text-sky-600 dark:text-sky-400" />}
          />
          <StatCard
            label="Versions & Deploys"
            value={stats?.totalVersions ?? 0}
            sub={`${stats?.totalDeployments ?? 0} recorded deployments`}
            icon={<CheckCircle2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="glass-panel rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Unpublished / Available Updates ({pendingUpdates.length})
            </h2>
            <Link to="/admin/apps" className="text-xs font-semibold text-cyan-700 hover:underline dark:text-cyan-300">
              Manage apps
            </Link>
          </div>
          {pendingUpdates.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">
              All applications match their latest available version.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-edge)]">
              {pendingUpdates.map((app) => (
                <div key={app.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{app.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Published: {app.currentPublishedVersion ?? 'None'} → Available:{' '}
                      <span className="font-mono font-semibold text-amber-700 dark:text-amber-400">
                        v{app.latestAvailableVersion}
                      </span>
                    </p>
                  </div>
                  <Link
                    to={`/admin/apps/${app.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline dark:text-cyan-300"
                  >
                    Review
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="glass-panel rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Recent Deployments
            </h2>
            <Link to="/admin/deployments" className="text-xs font-semibold text-cyan-700 hover:underline dark:text-cyan-300">
              View all
            </Link>
          </div>
          {(deploymentsQuery.data?.content ?? []).length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">No deployments recorded yet.</p>
          ) : (
            <div className="divide-y divide-[var(--border-edge)]">
              {deploymentsQuery.data?.content.map((d) => (
                <div key={d.id} className="flex items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {d.status === 'SUCCESS' ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      ) : (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                      )}
                      <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                        {d.applicationSlug}
                      </span>
                      <span className="rounded-md bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] text-[var(--text-secondary)]">
                        {d.provider} · {d.environment}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      {d.status} · {formatDateTime(d.deployedAt)}
                    </p>
                  </div>
                  {d.commitSha && (
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      {d.commitSha.slice(0, 7)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="glass-panel rounded-2xl p-5">
        <h2 className="mb-3 text-base font-semibold text-[var(--text-primary)]">
          Recent Downloads
        </h2>
        {(downloadsQuery.data?.recentDownloads ?? []).length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">No download events recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-edge)] text-[var(--text-muted)]">
                  <th className="py-2 pr-4 font-medium">Application</th>
                  <th className="py-2 pr-4 font-medium">Version</th>
                  <th className="py-2 pr-4 font-medium">Asset</th>
                  <th className="py-2 pr-4 font-medium">Platform</th>
                  <th className="py-2 font-medium">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-edge)]">
                {downloadsQuery.data?.recentDownloads.map((dl) => (
                  <tr key={dl.id}>
                    <td className="py-2.5 pr-4 font-medium text-[var(--text-primary)]">
                      {dl.applicationSlug}
                    </td>
                    <td className="py-2.5 pr-4 font-mono">v{dl.versionNumber}</td>
                    <td className="py-2.5 pr-4 text-[var(--text-secondary)]">{dl.fileName}</td>
                    <td className="py-2.5 pr-4">{formatPlatformLabel(dl.platform)}</td>
                    <td className="py-2.5 text-[var(--text-muted)]">
                      {formatDateTime(dl.downloadedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: number;
  sub: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[var(--text-muted)]">{label}</span>
        {icon}
      </div>
      <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--text-primary)]">
        {value.toLocaleString()}
      </p>
      <p className="mt-1 text-xs text-[var(--text-muted)]">{sub}</p>
    </div>
  );
}
