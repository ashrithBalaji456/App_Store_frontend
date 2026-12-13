import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, Edit3, Globe, Plus, Search, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { AppIcon } from '../../components/AppIcon';
import { GlassSelect } from '../../components/GlassSelect';
import { SeoHead } from '../../components/SeoHead';
import { EmptyState, ErrorState } from '../../components/StateViews';
import { useToast } from '../../context/ToastContext';
import type { ApplicationStatus } from '../../types/api';
import { formatAppTypeLabel, formatDate } from '../../utils/format';

export default function AdminAppsPage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | ''>('');

  const appsQuery = useQuery({
    queryKey: ['admin', 'apps', { search, statusFilter }],
    queryFn: () => adminApi.listApps({ q: search, status: statusFilter, size: 100 }),
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin'] });
    queryClient.invalidateQueries({ queryKey: ['public'] });
  };

  const publishMutation = useMutation({
    mutationFn: ({ id, publish }: { id: string; publish: boolean }) =>
      publish ? adminApi.publishApp(id) : adminApi.unpublishApp(id),
    onSuccess: (updated) => {
      invalidateAll();
      toast.success(
        updated.status === 'PUBLISHED' ? 'Application published' : 'Moved to draft',
        `${updated.name} is now ${updated.status}.`
      );
    },
    onError: (err) => toast.error('Action failed', (err as Error).message),
  });

  const archiveMutation = useMutation({
    mutationFn: (id: string) => adminApi.archiveApp(id),
    onSuccess: (updated) => {
      invalidateAll();
      toast.success('Application archived', updated.name);
    },
    onError: (err) => toast.error('Archive failed', (err as Error).message),
  });

  const featuredMutation = useMutation({
    mutationFn: ({ id, featured }: { id: string; featured: boolean }) =>
      adminApi.updateFeatured(id, featured, featured ? 1 : undefined),
    onSuccess: (updated) => {
      invalidateAll();
      toast.success(
        updated.featured ? 'Featured on homepage' : 'Removed from featured',
        updated.name
      );
    },
    onError: (err) => toast.error('Update failed', (err as Error).message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteApp(id),
    onSuccess: () => {
      invalidateAll();
      toast.success('Application deleted');
    },
    onError: (err) => toast.error('Delete failed', (err as Error).message),
  });

  const apps = appsQuery.data?.content ?? [];

  return (
    <div className="space-y-6">
      <SeoHead title="Manage Applications" description="Admin catalog management" path="/admin/apps" />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Applications
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Create, publish, feature, and manage releases across your catalog
          </p>
        </div>

        <Link
          to="/admin/apps/new"
          className="liquid-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Application
        </Link>
      </div>

      <div className="glass-panel relative z-30 flex flex-col gap-3 rounded-2xl p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter applications by name or slug..."
            className="glass-input h-10 w-full rounded-2xl pl-9 pr-3 text-sm"
          />
        </div>
        <GlassSelect
          ariaLabel="Filter by status"
          value={statusFilter}
          onChange={(val) => setStatusFilter(val as ApplicationStatus | '')}
          className="sm:w-48"
          options={[
            { value: '', label: 'All statuses' },
            { value: 'DRAFT', label: 'Draft' },
            { value: 'PUBLISHED', label: 'Published' },
            { value: 'ARCHIVED', label: 'Archived' },
          ]}
        />
      </div>

      {appsQuery.isError ? (
        <ErrorState message={(appsQuery.error as Error).message} onRetry={() => appsQuery.refetch()} />
      ) : appsQuery.isLoading ? (
        <div className="py-10 text-center text-sm text-[var(--text-muted)]">Loading catalog...</div>
      ) : apps.length === 0 ? (
        <EmptyState
          title="No applications found"
          description="Add your first application to start publishing versions and tracking deployments."
          action={
            <Link
              to="/admin/apps/new"
              className="liquid-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
            >
              <Plus className="h-4 w-4" />
              Add Application
            </Link>
          }
        />
      ) : (
        <div className="glass-panel overflow-x-auto rounded-2xl">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-edge)] text-xs text-[var(--text-muted)]">
                <th className="px-4 py-3 font-medium">Application</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Published Ver</th>
                <th className="px-4 py-3 font-medium">Downloads</th>
                <th className="px-4 py-3 font-medium">Web Users</th>
                <th className="px-4 py-3 font-medium">Updated</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-edge)]">
              {apps.map((app) => (
                <tr key={app.id} className="hover:bg-white/35 dark:hover:bg-white/5">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <AppIcon name={app.name} iconUrl={app.iconUrl} size="sm" />
                      <div>
                        <Link
                          to={`/admin/apps/${app.id}`}
                          className="font-semibold text-[var(--text-primary)] hover:text-cyan-700 dark:hover:text-cyan-300"
                        >
                          {app.name}
                        </Link>
                        <div className="text-xs text-[var(--text-muted)]">
                          /{app.slug} · {formatAppTypeLabel(app.applicationType)}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-lg px-2 py-0.5 text-xs font-semibold ${
                        app.status === 'PUBLISHED'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : app.status === 'DRAFT'
                            ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                            : 'bg-slate-500/15 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {app.currentPublishedVersion ? `v${app.currentPublishedVersion}` : '—'}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-xs">
                    {app.totalDownloads.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-xs">
                    {app.productionWebsiteUrl ? (app.websiteVisits ?? 0).toLocaleString() : '—'}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--text-muted)]">
                    {formatDate(app.updatedAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        title={app.featured ? 'Unfeature' : 'Feature on homepage'}
                        onClick={() =>
                          featuredMutation.mutate({ id: app.id, featured: !app.featured })
                        }
                        className={`liquid-btn-secondary rounded-lg p-1.5 ${
                          app.featured
                            ? 'text-amber-500'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <Star className="h-3.5 w-3.5" fill={app.featured ? 'currentColor' : 'none'} />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          publishMutation.mutate({
                            id: app.id,
                            publish: app.status !== 'PUBLISHED',
                          })
                        }
                        className="liquid-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium"
                      >
                        <Globe className="h-3 w-3" />
                        {app.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                      </button>

                      {app.status !== 'ARCHIVED' && (
                        <button
                          type="button"
                          title="Archive"
                          onClick={() => archiveMutation.mutate(app.id)}
                          className="liquid-btn-secondary rounded-lg p-1.5 text-[var(--text-muted)]"
                        >
                          <Archive className="h-3.5 w-3.5" />
                        </button>
                      )}

                      <Link
                        to={`/admin/apps/${app.id}`}
                        title="Edit & Manage"
                        className="liquid-btn-primary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold"
                      >
                        <Edit3 className="h-3 w-3" />
                        Manage
                      </Link>

                      <button
                        type="button"
                        title="Delete permanently"
                        onClick={() => {
                          if (window.confirm(`Delete "${app.name}" permanently?`)) {
                            deleteMutation.mutate(app.id);
                          }
                        }}
                        className="liquid-btn-secondary rounded-lg p-1.5 text-[var(--text-muted)] hover:border-rose-400/50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
