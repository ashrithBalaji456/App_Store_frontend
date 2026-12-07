import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  GitBranch,
  Globe,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { GlassSelect } from '../../components/GlassSelect';
import { SeoHead } from '../../components/SeoHead';
import { ErrorState } from '../../components/StateViews';
import { useToast } from '../../context/ToastContext';
import type {
  ApplicationStatus,
  ApplicationType,
  ApplicationUpsertRequest,
  AssetFileType,
  DeploymentEnvironment,
  DeploymentProvider,
  DeploymentStatus,
  Platform,
  StorageProvider,
} from '../../types/api';
import { formatDateTime, formatFileSize, formatPlatformLabel } from '../../utils/format';

type EditorTab = 'details' | 'screenshots' | 'versions' | 'github' | 'deployments';

const ALL_PLATFORMS: Platform[] = [
  'ANDROID',
  'WEB',
  'WINDOWS',
  'MACOS',
  'LINUX',
  'CROSS_PLATFORM',
  'OTHER',
];

const APP_TYPES: ApplicationType[] = [
  'ANDROID_APPLICATION',
  'WEB_APPLICATION',
  'DESKTOP_APPLICATION',
  'FULL_STACK_APPLICATION',
  'OTHER',
];

export default function AdminAppEditorPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [tab, setTab] = useState<EditorTab>('details');

  // App details form state
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [detailedDescription, setDetailedDescription] = useState('');
  const [iconUrl, setIconUrl] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [applicationType, setApplicationType] = useState<ApplicationType>('ANDROID_APPLICATION');
  const [supportedPlatforms, setSupportedPlatforms] = useState<Platform[]>(['ANDROID']);
  const [tagsText, setTagsText] = useState('');
  const [productionWebsiteUrl, setProductionWebsiteUrl] = useState('');
  const [githubRepositoryUrl, setGithubRepositoryUrl] = useState('');
  const [featured, setFeatured] = useState(false);
  const [featuredOrder, setFeaturedOrder] = useState('');
  const [initialStatus, setInitialStatus] = useState<ApplicationStatus>('DRAFT');

  // Screenshot form state
  const [shotUrl, setShotUrl] = useState('');
  const [shotCaption, setShotCaption] = useState('');
  const [shotPlatform, setShotPlatform] = useState<Platform>('ANDROID');
  const [shotOrder, setShotOrder] = useState('0');

  // Version form state
  const [verNumber, setVerNumber] = useState('');
  const [verName, setVerName] = useState('');
  const [verNotes, setVerNotes] = useState('');
  const [verMinSupported, setVerMinSupported] = useState('');

  // Asset form state (per selected version)
  const [assetTargetVersionId, setAssetTargetVersionId] = useState<string>('');
  const [assetFileName, setAssetFileName] = useState('');
  const [assetFileType, setAssetFileType] = useState<AssetFileType>('APK');
  const [assetPlatform, setAssetPlatform] = useState<Platform>('ANDROID');
  const [assetFileSize, setAssetFileSize] = useState('');
  const [assetDownloadUrl, setAssetDownloadUrl] = useState('');
  const [assetProvider, setAssetProvider] = useState<StorageProvider>('GITHUB_RELEASE');
  const [assetChecksum, setAssetChecksum] = useState('');

  // GitHub connect form state
  const [ghUrl, setGhUrl] = useState('');
  const [ghBranch, setGhBranch] = useState('main');
  const [ghAutoSync, setGhAutoSync] = useState(true);
  const [ghAutoPublish, setGhAutoPublish] = useState(false);

  // Manual deployment form state
  const [depProvider, setDepProvider] = useState<DeploymentProvider>('VERCEL');
  const [depEnv, setDepEnv] = useState<DeploymentEnvironment>('PRODUCTION');
  const [depStatus, setDepStatus] = useState<DeploymentStatus>('SUCCESS');
  const [depCommitSha, setDepCommitSha] = useState('');
  const [depBranch, setDepBranch] = useState('main');
  const [depUrl, setDepUrl] = useState('');

  const categoriesQuery = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: adminApi.listCategories,
  });

  const appQuery = useQuery({
    queryKey: ['admin', 'app', id],
    queryFn: () => adminApi.getApp(id!),
    enabled: !isNew,
  });

  const versionsQuery = useQuery({
    queryKey: ['admin', 'app', id, 'versions'],
    queryFn: () => adminApi.listVersions(id!),
    enabled: !isNew,
  });

  const downloadStatsQuery = useQuery({
    queryKey: ['admin', 'app', id, 'download-stats'],
    queryFn: () => adminApi.getAppDownloadStats(id!, 10),
    enabled: !isNew && tab === 'versions',
  });

  const githubQuery = useQuery({
    queryKey: ['admin', 'app', id, 'github'],
    queryFn: () => adminApi.getGitHubConnection(id!),
    enabled: !isNew && tab === 'github',
    retry: false,
  });

  const deploymentsQuery = useQuery({
    queryKey: ['admin', 'app', id, 'deployments'],
    queryFn: () => adminApi.listAppDeployments(id!, 0, 20),
    enabled: !isNew && tab === 'deployments',
  });

  useEffect(() => {
    const app = appQuery.data;
    if (!app) return;
    setName(app.name);
    setSlug(app.slug);
    setShortDescription(app.shortDescription ?? '');
    setDetailedDescription(app.detailedDescription ?? '');
    setIconUrl(app.iconUrl ?? '');
    setCategoryId(app.category?.id ?? '');
    setApplicationType(app.applicationType);
    setSupportedPlatforms(app.supportedPlatforms ?? []);
    setTagsText((app.tags ?? []).join(', '));
    setProductionWebsiteUrl(app.productionWebsiteUrl ?? '');
    setGithubRepositoryUrl(app.githubRepositoryUrl ?? '');
    setFeatured(app.featured);
    setFeaturedOrder(
      app.featuredOrder !== undefined && app.featuredOrder !== null ? String(app.featuredOrder) : ''
    );
    if (app.githubRepositoryUrl && !ghUrl) {
      setGhUrl(app.githubRepositoryUrl);
    }
  }, [appQuery.data]);

  useEffect(() => {
    if (githubQuery.data) {
      setGhUrl(githubQuery.data.repositoryUrl);
      setGhBranch(githubQuery.data.defaultBranch ?? 'main');
      setGhAutoSync(githubQuery.data.autoSyncEnabled);
      setGhAutoPublish(githubQuery.data.autoPublishReleases);
    }
  }, [githubQuery.data]);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin'] });
    queryClient.invalidateQueries({ queryKey: ['public'] });
  };

  const saveAppMutation = useMutation({
    mutationFn: () => {
      const payload: ApplicationUpsertRequest = {
        name: name.trim(),
        slug: slug.trim() || undefined,
        shortDescription: shortDescription.trim() || undefined,
        detailedDescription: detailedDescription.trim() || undefined,
        iconUrl: iconUrl.trim() || undefined,
        categoryId: categoryId || undefined,
        applicationType,
        supportedPlatforms,
        tags: tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        productionWebsiteUrl: productionWebsiteUrl.trim() || undefined,
        githubRepositoryUrl: githubRepositoryUrl.trim() || undefined,
        featured,
        featuredOrder: featured && featuredOrder ? Number(featuredOrder) : undefined,
        status: isNew ? initialStatus : undefined,
      };
      return isNew ? adminApi.createApp(payload) : adminApi.updateApp(id!, payload);
    },
    onSuccess: (saved) => {
      invalidate();
      toast.success(
        isNew ? 'Application created successfully' : 'Application updated',
        `"${saved.name}" has been saved (${saved.status}).`
      );
      if (isNew) {
        navigate(`/admin/apps/${saved.id}`, { replace: true });
      }
    },
    onError: (err) => toast.error('Save failed', (err as Error).message),
  });

  const statusActionMutation = useMutation({
    mutationFn: (action: 'publish' | 'unpublish' | 'archive') => {
      if (action === 'publish') return adminApi.publishApp(id!);
      if (action === 'unpublish') return adminApi.unpublishApp(id!);
      return adminApi.archiveApp(id!);
    },
    onSuccess: (updated) => {
      invalidate();
      toast.success(
        updated.status === 'PUBLISHED'
          ? 'Application published'
          : `Application status set to ${updated.status}`,
        updated.name
      );
    },
    onError: (err) => toast.error('Status update failed', (err as Error).message),
  });

  const addScreenshotMutation = useMutation({
    mutationFn: () =>
      adminApi.addScreenshot(id!, {
        imageUrl: shotUrl.trim(),
        caption: shotCaption.trim() || undefined,
        platform: shotPlatform,
        displayOrder: Number(shotOrder) || 0,
      }),
    onSuccess: () => {
      invalidate();
      setShotUrl('');
      setShotCaption('');
      toast.success('Screenshot added');
    },
    onError: (err) => toast.error('Failed to add screenshot', (err as Error).message),
  });

  const deleteScreenshotMutation = useMutation({
    mutationFn: (screenshotId: string) => adminApi.deleteScreenshot(id!, screenshotId),
    onSuccess: () => {
      invalidate();
      toast.success('Screenshot removed');
    },
    onError: (err) => toast.error('Delete failed', (err as Error).message),
  });

  const createVersionMutation = useMutation({
    mutationFn: () =>
      adminApi.createVersion(id!, {
        versionNumber: verNumber.trim(),
        releaseName: verName.trim() || undefined,
        releaseNotes: verNotes.trim() || undefined,
        minimumSupportedVersion: verMinSupported.trim() || undefined,
      }),
    onSuccess: (v) => {
      invalidate();
      setVerNumber('');
      setVerName('');
      setVerNotes('');
      setVerMinSupported('');
      setAssetTargetVersionId(v.id);
      toast.success('Version created', `Draft version v${v.versionNumber} is ready.`);
    },
    onError: (err) => toast.error('Version creation failed', (err as Error).message),
  });

  const publishVersionMutation = useMutation({
    mutationFn: (versionId: string) => adminApi.publishVersion(id!, versionId),
    onSuccess: (v) => {
      invalidate();
      toast.success('Version published', `v${v.versionNumber} is now live.`);
    },
    onError: (err) => toast.error('Publish failed', (err as Error).message),
  });

  const rollbackVersionMutation = useMutation({
    mutationFn: (targetVersionId: string) => adminApi.rollbackVersion(id!, { targetVersionId }),
    onSuccess: (v) => {
      invalidate();
      toast.success('Rollback completed', `Active release restored to v${v.versionNumber}.`);
    },
    onError: (err) => toast.error('Rollback failed', (err as Error).message),
  });

  const deleteVersionMutation = useMutation({
    mutationFn: (versionId: string) => adminApi.deleteVersion(id!, versionId),
    onSuccess: () => {
      invalidate();
      toast.success('Draft version deleted');
    },
    onError: (err) => toast.error('Delete failed', (err as Error).message),
  });

  const addAssetMutation = useMutation({
    mutationFn: () =>
      adminApi.addAsset(id!, assetTargetVersionId, {
        fileName: assetFileName.trim(),
        fileType: assetFileType,
        platform: assetPlatform,
        fileSize: assetFileSize ? Number(assetFileSize) : undefined,
        downloadUrl: assetDownloadUrl.trim(),
        storageProvider: assetProvider,
        sha256Checksum: assetChecksum.trim() || undefined,
      }),
    onSuccess: (a) => {
      invalidate();
      setAssetFileName('');
      setAssetFileSize('');
      setAssetDownloadUrl('');
      setAssetChecksum('');
      toast.success('Asset attached', a.fileName);
    },
    onError: (err) => toast.error('Failed to attach asset', (err as Error).message),
  });

  const deleteAssetMutation = useMutation({
    mutationFn: ({ versionId, assetId }: { versionId: string; assetId: string }) =>
      adminApi.deleteAsset(id!, versionId, assetId),
    onSuccess: () => {
      invalidate();
      toast.success('Asset removed');
    },
    onError: (err) => toast.error('Remove failed', (err as Error).message),
  });

  const connectGitHubMutation = useMutation({
    mutationFn: () =>
      adminApi.connectGitHub(id!, {
        repositoryUrl: ghUrl.trim(),
        defaultBranch: ghBranch.trim() || 'main',
        autoSyncEnabled: ghAutoSync,
        autoPublishReleases: ghAutoPublish,
      }),
    onSuccess: () => {
      invalidate();
      toast.success('GitHub repository connected');
    },
    onError: (err) => toast.error('GitHub connection failed', (err as Error).message),
  });

  const syncGitHubMutation = useMutation({
    mutationFn: () => adminApi.syncGitHub(id!),
    onSuccess: (res) => {
      invalidate();
      toast.success(
        'GitHub sync complete',
        `${res.releasesDiscovered} releases (${res.versionsCreated} created, ${res.versionsUpdated} updated).`
      );
    },
    onError: (err) => toast.error('GitHub sync failed', (err as Error).message),
  });

  const disconnectGitHubMutation = useMutation({
    mutationFn: () => adminApi.disconnectGitHub(id!),
    onSuccess: () => {
      invalidate();
      toast.info('Disconnected GitHub repository');
    },
    onError: (err) => toast.error('Disconnect failed', (err as Error).message),
  });

  const recordDeploymentMutation = useMutation({
    mutationFn: () =>
      adminApi.recordManualDeployment(id!, {
        provider: depProvider,
        environment: depEnv,
        status: depStatus,
        commitSha: depCommitSha.trim() || undefined,
        branch: depBranch.trim() || undefined,
        deploymentUrl: depUrl.trim() || undefined,
      }),
    onSuccess: (d) => {
      invalidate();
      setDepCommitSha('');
      setDepUrl('');
      toast.success('Deployment recorded', `${d.provider} · ${d.environment} (${d.status})`);
    },
    onError: (err) => toast.error('Failed to record deployment', (err as Error).message),
  });

  const togglePlatform = (p: Platform) => {
    setSupportedPlatforms((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  if (!isNew && appQuery.isError) {
    return (
      <ErrorState message={(appQuery.error as Error).message} onRetry={() => appQuery.refetch()} />
    );
  }

  const app = appQuery.data;
  const versions = versionsQuery.data ?? [];
  const unpublishedVersions = versions.filter((v) => v.status !== 'PUBLISHED');

  return (
    <div className="space-y-6">
      <SeoHead
        title={isNew ? 'New Application' : `Edit ${app?.name ?? 'Application'}`}
        description="Manage application details, versions, assets, GitHub sync, and deployments."
        path={isNew ? '/admin/apps/new' : `/admin/apps/${id}`}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/admin/apps"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Applications
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {isNew ? 'Add New Application' : app?.name ?? 'Loading...'}
            </h1>
            {app && (
              <span className="rounded-lg bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-semibold">
                {app.status}
              </span>
            )}
          </div>
        </div>

        {!isNew && app && (
          <div className="flex flex-wrap items-center gap-2">
            {app.status === 'PUBLISHED' && (
              <Link
                to={`/apps/${app.slug}`}
                target="_blank"
                className="liquid-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
              >
                View Public Page
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            )}
            {app.status !== 'PUBLISHED' ? (
              <button
                type="button"
                onClick={() => statusActionMutation.mutate('publish')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-600/25 transition hover:brightness-110"
              >
                <Globe className="h-3.5 w-3.5" />
                Publish App
              </button>
            ) : (
              <button
                type="button"
                onClick={() => statusActionMutation.mutate('unpublish')}
                className="liquid-btn-secondary rounded-xl px-3.5 py-2 text-xs font-semibold"
              >
                Unpublish (Draft)
              </button>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      {!isNew && (
        <div className="flex gap-1 overflow-x-auto border-b border-[var(--border-edge)] pb-px">
          {(
            [
              ['details', 'Details'],
              ['screenshots', `Screenshots (${app?.screenshots.length ?? 0})`],
              ['versions', `Versions & Assets (${versions.length})`],
              ['github', 'GitHub Sync'],
              ['deployments', 'Deployments'],
            ] as [EditorTab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`shrink-0 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
                tab === key
                  ? 'border-cyan-500 text-cyan-700 dark:text-cyan-300'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* TAB 1: DETAILS */}
      {tab === 'details' && (
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            saveAppMutation.mutate();
          }}
          className="glass-panel space-y-6 rounded-2xl p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Application Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="glass-input mt-1 h-10 w-full rounded-xl px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Slug (optional, auto-generated)
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="smart-sleep-timer"
                className="glass-input mt-1 h-10 w-full rounded-xl px-3 font-mono text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Application Type *
              </label>
              <GlassSelect
                ariaLabel="Application Type"
                value={applicationType}
                onChange={(val) => setApplicationType(val as ApplicationType)}
                className="mt-1"
                options={APP_TYPES.map((t) => ({ value: t, label: t.replace(/_/g, ' ') }))}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Category
              </label>
              <GlassSelect
                ariaLabel="Category"
                value={categoryId}
                onChange={setCategoryId}
                className="mt-1"
                options={[
                  { value: '', label: 'Uncategorized' },
                  ...(categoriesQuery.data ?? []).map((cat) => ({ value: cat.id, label: cat.name })),
                ]}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)]">
              Short Description
            </label>
            <input
              type="text"
              maxLength={300}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="glass-input mt-1 h-10 w-full rounded-xl px-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)]">
              Detailed Description
            </label>
            <textarea
              rows={5}
              value={detailedDescription}
              onChange={(e) => setDetailedDescription(e.target.value)}
              className="glass-input mt-1 w-full rounded-xl p-3 text-sm"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[var(--text-secondary)]">
              Supported Platforms
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {ALL_PLATFORMS.map((p) => {
                const checked = supportedPlatforms.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => togglePlatform(p)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                      checked
                        ? 'border-cyan-500/60 bg-cyan-500/15 text-cyan-800 dark:text-cyan-200'
                        : 'border-[var(--border-edge)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {formatPlatformLabel(p)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Icon URL
              </label>
              <input
                type="url"
                value={iconUrl}
                onChange={(e) => setIconUrl(e.target.value)}
                placeholder="https://..."
                className="glass-input mt-1 h-10 w-full rounded-xl px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="android, utilities, offline"
                className="glass-input mt-1 h-10 w-full rounded-xl px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Production Website URL
              </label>
              <input
                type="url"
                value={productionWebsiteUrl}
                onChange={(e) => setProductionWebsiteUrl(e.target.value)}
                placeholder="https://app.example.com"
                className="glass-input mt-1 h-10 w-full rounded-xl px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                GitHub Repository URL (optional)
              </label>
              <input
                type="url"
                value={githubRepositoryUrl}
                onChange={(e) => setGithubRepositoryUrl(e.target.value)}
                placeholder="https://github.com/owner/repo"
                className="glass-input mt-1 h-10 w-full rounded-xl px-3 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 border-t border-[var(--border-edge)] pt-4">
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              <span>Featured on Homepage</span>
            </label>

            {featured && (
              <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span>Featured Order:</span>
                <input
                  type="number"
                  value={featuredOrder}
                  onChange={(e) => setFeaturedOrder(e.target.value)}
                  className="glass-input h-8 w-20 rounded-lg px-2 text-sm"
                />
              </label>
            )}

            {isNew && (
              <div className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span>Initial Status:</span>
                <GlassSelect
                  ariaLabel="Initial Status"
                  size="xs"
                  value={initialStatus}
                  onChange={(val) => setInitialStatus(val as ApplicationStatus)}
                  className="w-36"
                  options={[
                    { value: 'DRAFT', label: 'DRAFT' },
                    { value: 'PUBLISHED', label: 'PUBLISHED' },
                  ]}
                />
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saveAppMutation.isPending}
              className="liquid-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saveAppMutation.isPending
                ? 'Saving...'
                : isNew
                  ? 'Create Application'
                  : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: SCREENSHOTS */}
      {!isNew && tab === 'screenshots' && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addScreenshotMutation.mutate();
            }}
            className="glass-panel grid grid-cols-1 gap-3 rounded-2xl p-5 sm:grid-cols-4"
          >
            <input
              type="url"
              required
              value={shotUrl}
              onChange={(e) => setShotUrl(e.target.value)}
              placeholder="Screenshot image URL (https://...)"
              className="glass-input h-10 rounded-xl px-3 text-sm sm:col-span-2"
            />
            <input
              type="text"
              value={shotCaption}
              onChange={(e) => setShotCaption(e.target.value)}
              placeholder="Caption (optional)"
              className="glass-input h-10 rounded-xl px-3 text-sm"
            />
            <div className="flex gap-2">
              <GlassSelect
                ariaLabel="Screenshot platform"
                value={shotPlatform}
                onChange={(val) => setShotPlatform(val as Platform)}
                className="flex-1"
                options={ALL_PLATFORMS.map((p) => ({ value: p, label: p }))}
              />
              <input
                type="number"
                value={shotOrder}
                onChange={(e) => setShotOrder(e.target.value)}
                className="glass-input h-10 w-16 rounded-2xl px-2 text-xs"
              />
              <button
                type="submit"
                disabled={addScreenshotMutation.isPending}
                className="liquid-btn-primary inline-flex items-center gap-1 rounded-xl px-3.5 text-xs font-semibold"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(app?.screenshots ?? []).map((shot) => (
              <div
                key={shot.id}
                className="glass-card overflow-hidden rounded-2xl"
              >
                <img
                  src={shot.imageUrl}
                  alt={shot.caption ?? 'Screenshot'}
                  className="h-44 w-full object-cover"
                />
                <div className="flex items-center justify-between p-3 text-xs">
                  <div>
                    <p className="font-medium text-[var(--text-primary)]">
                      {shot.caption || 'No caption'}
                    </p>
                    <p className="text-[var(--text-muted)]">
                      Order {shot.displayOrder} {shot.platform ? `· ${shot.platform}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteScreenshotMutation.mutate(shot.id)}
                    className="liquid-btn-secondary rounded-lg p-1.5 text-[var(--text-muted)] hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: VERSIONS & ASSETS */}
      {!isNew && tab === 'versions' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createVersionMutation.mutate();
              }}
              className="glass-panel space-y-3 rounded-2xl p-5"
            >
              <h2 className="text-base font-semibold">Create Version</h2>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={verNumber}
                  onChange={(e) => setVerNumber(e.target.value)}
                  placeholder="Version (e.g. 1.0.0)"
                  className="glass-input h-9 rounded-xl px-3 font-mono text-xs"
                />
                <input
                  type="text"
                  value={verName}
                  onChange={(e) => setVerName(e.target.value)}
                  placeholder="Release name (optional)"
                  className="glass-input h-9 rounded-xl px-3 text-sm"
                />
              </div>
              <input
                type="text"
                value={verMinSupported}
                onChange={(e) => setVerMinSupported(e.target.value)}
                placeholder="Minimum supported version (optional)"
                className="glass-input h-9 w-full rounded-xl px-3 font-mono text-xs"
              />
              <textarea
                rows={3}
                value={verNotes}
                onChange={(e) => setVerNotes(e.target.value)}
                placeholder="Release notes..."
                className="glass-input w-full rounded-xl p-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={createVersionMutation.isPending}
                className="liquid-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                {createVersionMutation.isPending ? 'Creating...' : 'Create Draft Version'}
              </button>
            </form>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                addAssetMutation.mutate();
              }}
              className="glass-panel space-y-3 rounded-2xl p-5"
            >
              <h2 className="text-base font-semibold">Attach Downloadable Asset</h2>
              <GlassSelect
                ariaLabel="Target unpublished version"
                size="sm"
                value={assetTargetVersionId}
                onChange={setAssetTargetVersionId}
                placeholder="Select unpublished version..."
                options={[
                  { value: '', label: 'Select unpublished version...' },
                  ...unpublishedVersions.map((v) => ({
                    value: v.id,
                    label: `v${v.versionNumber} (${v.status})`,
                  })),
                ]}
              />

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={assetFileName}
                  onChange={(e) => setAssetFileName(e.target.value)}
                  placeholder="app-v1.0.0.apk"
                  className="glass-input h-9 rounded-2xl px-3 text-sm"
                />
                <input
                  type="number"
                  value={assetFileSize}
                  onChange={(e) => setAssetFileSize(e.target.value)}
                  placeholder="Size in bytes (optional)"
                  className="glass-input h-9 rounded-2xl px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <GlassSelect
                  ariaLabel="Asset file type"
                  size="sm"
                  value={assetFileType}
                  onChange={(val) => setAssetFileType(val as AssetFileType)}
                  options={(
                    ['APK', 'AAB', 'EXE', 'MSI', 'ZIP', 'DMG', 'DEB', 'APPIMAGE', 'OTHER'] as AssetFileType[]
                  ).map((ft) => ({ value: ft, label: ft }))}
                />
                <GlassSelect
                  ariaLabel="Asset platform"
                  size="sm"
                  value={assetPlatform}
                  onChange={(val) => setAssetPlatform(val as Platform)}
                  options={ALL_PLATFORMS.map((p) => ({ value: p, label: p }))}
                />
                <GlassSelect
                  ariaLabel="Storage provider"
                  size="sm"
                  value={assetProvider}
                  onChange={(val) => setAssetProvider(val as StorageProvider)}
                  options={(
                    ['GITHUB_RELEASE', 'EXTERNAL_URL', 'S3', 'GCS', 'CLOUDFLARE_R2', 'OTHER'] as StorageProvider[]
                  ).map((sp) => ({ value: sp, label: sp }))}
                />
              </div>

              <input
                type="url"
                required
                value={assetDownloadUrl}
                onChange={(e) => setAssetDownloadUrl(e.target.value)}
                placeholder="Download URL (https://github.com/.../app.apk)"
                className="glass-input h-9 w-full rounded-xl px-3 text-sm"
              />
              <input
                type="text"
                value={assetChecksum}
                onChange={(e) => setAssetChecksum(e.target.value)}
                placeholder="SHA-256 checksum (64 hex chars, optional)"
                className="glass-input h-9 w-full rounded-xl px-3 font-mono text-xs"
              />
              <button
                type="submit"
                disabled={addAssetMutation.isPending || !assetTargetVersionId}
                className="liquid-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
              >
                <Upload className="h-3.5 w-3.5" />
                {addAssetMutation.isPending ? 'Attaching...' : 'Attach Asset'}
              </button>
            </form>
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-semibold">Version History</h2>
            {versions.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No versions created yet.</p>
            ) : (
              versions.map((v) => (
                <div
                  key={v.id}
                  className="glass-panel space-y-3 rounded-2xl p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-base font-semibold">v{v.versionNumber}</span>
                      <span
                        className={`rounded-lg px-2 py-0.5 text-xs font-semibold ${
                          v.currentPublished
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {v.currentPublished ? 'ACTIVE PUBLISHED' : v.status}
                      </span>
                      {v.releaseName && (
                        <span className="text-sm text-[var(--text-secondary)]">{v.releaseName}</span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {v.status !== 'PUBLISHED' && (
                        <>
                          <button
                            type="button"
                            onClick={() => publishVersionMutation.mutate(v.id)}
                            className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:brightness-110"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Publish Version
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteVersionMutation.mutate(v.id)}
                            className="liquid-btn-secondary rounded-xl p-1.5 text-[var(--text-muted)] hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                      {v.status === 'PUBLISHED' && !v.currentPublished && (
                        <button
                          type="button"
                          onClick={() => rollbackVersionMutation.mutate(v.id)}
                          className="liquid-btn-secondary inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Rollback to v{v.versionNumber}
                        </button>
                      )}
                    </div>
                  </div>

                  {v.releaseNotes && (
                    <p className="whitespace-pre-line text-xs text-[var(--text-secondary)]">
                      {v.releaseNotes}
                    </p>
                  )}

                  {v.assets.length > 0 && (
                    <div className="divide-y divide-[var(--border-edge)] rounded-xl border border-[var(--border-edge)] bg-[var(--bg-subtle)]">
                      {v.assets.map((asset) => (
                        <div
                          key={asset.id}
                          className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                        >
                          <div>
                            <span className="font-medium text-[var(--text-primary)]">
                              {asset.fileName}
                            </span>{' '}
                            <span className="text-[var(--text-muted)]">
                              ({asset.fileType} · {asset.platform} · {formatFileSize(asset.fileSize)} ·{' '}
                              {asset.downloadCount} downloads)
                            </span>
                          </div>
                          {v.status !== 'PUBLISHED' && (
                            <button
                              type="button"
                              onClick={() =>
                                deleteAssetMutation.mutate({ versionId: v.id, assetId: asset.id })
                              }
                              className="text-rose-600 hover:underline dark:text-rose-400"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {downloadStatsQuery.data && (
            <div className="glass-panel rounded-2xl p-5">
              <h2 className="mb-2 text-sm font-semibold">
                Download Statistics (Total: {downloadStatsQuery.data.totalDownloads})
              </h2>
              <div className="flex flex-wrap gap-3 text-xs text-[var(--text-secondary)]">
                {downloadStatsQuery.data.downloadsByVersion.map((dv) => (
                  <span key={dv.versionId} className="rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1">
                    v{dv.versionNumber}: <strong>{dv.count}</strong>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: GITHUB SYNC */}
      {!isNew && tab === 'github' && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              connectGitHubMutation.mutate();
            }}
            className="glass-panel space-y-4 rounded-2xl p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                <h2 className="text-base font-semibold">GitHub Repository Connection</h2>
              </div>
              {githubQuery.data && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={syncGitHubMutation.isPending}
                    onClick={() => syncGitHubMutation.mutate()}
                    className="liquid-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${syncGitHubMutation.isPending ? 'animate-spin' : ''}`}
                    />
                    {syncGitHubMutation.isPending ? 'Syncing...' : 'Sync Now'}
                  </button>
                  <button
                    type="button"
                    onClick={() => disconnectGitHubMutation.mutate()}
                    className="liquid-btn-secondary rounded-xl px-3 py-1.5 text-xs font-medium text-rose-600"
                  >
                    Disconnect
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="url"
                required
                value={ghUrl}
                onChange={(e) => setGhUrl(e.target.value)}
                placeholder="https://github.com/owner/repository"
                className="glass-input h-10 rounded-xl px-3 text-sm"
              />
              <input
                type="text"
                value={ghBranch}
                onChange={(e) => setGhBranch(e.target.value)}
                placeholder="Default branch (main)"
                className="glass-input h-10 rounded-xl px-3 text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-6 text-sm">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={ghAutoSync}
                  onChange={(e) => setGhAutoSync(e.target.checked)}
                />
                <span>Enable scheduled synchronization</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={ghAutoPublish}
                  onChange={(e) => setGhAutoPublish(e.target.checked)}
                />
                <span>Auto-publish synced GitHub releases (off by default)</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={connectGitHubMutation.isPending}
              className="liquid-btn-primary rounded-xl px-4 py-2 text-xs font-semibold"
            >
              {githubQuery.data ? 'Update GitHub Connection' : 'Connect Repository'}
            </button>

            {githubQuery.data && (
              <div className="grid grid-cols-1 gap-2 rounded-xl border border-[var(--border-edge)] bg-[var(--bg-subtle)] p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-[var(--text-muted)]">Sync Status: </span>
                  <span className="font-semibold">{githubQuery.data.syncStatus}</span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Last Synced: </span>
                  <span>{formatDateTime(githubQuery.data.lastSyncedAt)}</span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Latest Commit: </span>
                  <span className="font-mono">
                    {githubQuery.data.latestCommitSha?.slice(0, 7) ?? '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Latest Release Tag: </span>
                  <span className="font-mono">{githubQuery.data.latestReleaseTag ?? '—'}</span>
                </div>
                {githubQuery.data.lastSyncError && (
                  <div className="text-rose-600 sm:col-span-2">
                    Error: {githubQuery.data.lastSyncError}
                  </div>
                )}
              </div>
            )}
          </form>
        </div>
      )}

      {/* TAB 5: DEPLOYMENTS */}
      {!isNew && tab === 'deployments' && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              recordDeploymentMutation.mutate();
            }}
            className="glass-panel space-y-3 rounded-2xl p-5"
          >
            <h2 className="text-base font-semibold">Record Deployment Manually</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <GlassSelect
                ariaLabel="Deployment provider"
                size="sm"
                value={depProvider}
                onChange={(val) => setDepProvider(val as DeploymentProvider)}
                options={(
                  ['VERCEL', 'RENDER', 'NETLIFY', 'GITHUB_PAGES', 'CLOUDFLARE_PAGES', 'CUSTOM', 'MANUAL'] as DeploymentProvider[]
                ).map((p) => ({ value: p, label: p }))}
              />
              <GlassSelect
                ariaLabel="Deployment environment"
                size="sm"
                value={depEnv}
                onChange={(val) => setDepEnv(val as DeploymentEnvironment)}
                options={[
                  { value: 'PRODUCTION', label: 'PRODUCTION' },
                  { value: 'PREVIEW', label: 'PREVIEW' },
                  { value: 'STAGING', label: 'STAGING' },
                ]}
              />
              <GlassSelect
                ariaLabel="Deployment status"
                size="sm"
                value={depStatus}
                onChange={(val) => setDepStatus(val as DeploymentStatus)}
                options={[
                  { value: 'SUCCESS', label: 'SUCCESS' },
                  { value: 'FAILED', label: 'FAILED' },
                  { value: 'BUILDING', label: 'BUILDING' },
                  { value: 'QUEUED', label: 'QUEUED' },
                  { value: 'CANCELED', label: 'CANCELED' },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={depCommitSha}
                onChange={(e) => setDepCommitSha(e.target.value)}
                placeholder="Commit SHA (optional)"
                className="glass-input h-9 rounded-xl px-3 font-mono text-xs"
              />
              <input
                type="text"
                value={depBranch}
                onChange={(e) => setDepBranch(e.target.value)}
                placeholder="Branch"
                className="glass-input h-9 rounded-xl px-3 text-xs"
              />
              <input
                type="url"
                value={depUrl}
                onChange={(e) => setDepUrl(e.target.value)}
                placeholder="Deployment URL (https://...)"
                className="glass-input h-9 rounded-xl px-3 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={recordDeploymentMutation.isPending}
              className="liquid-btn-primary rounded-xl px-4 py-2 text-xs font-semibold"
            >
              {recordDeploymentMutation.isPending ? 'Recording...' : 'Record Deployment'}
            </button>
          </form>

          <div className="glass-panel divide-y divide-[var(--border-edge)] overflow-hidden rounded-2xl">
            {(deploymentsQuery.data?.content ?? []).length === 0 ? (
              <p className="p-5 text-sm text-[var(--text-muted)]">No deployments recorded yet.</p>
            ) : (
              deploymentsQuery.data?.content.map((d) => (
                <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 p-4 text-xs">
                  <div>
                    <span className="font-semibold">{d.provider}</span> · {d.environment} ·{' '}
                    <span
                      className={
                        d.status === 'SUCCESS'
                          ? 'font-semibold text-emerald-600'
                          : 'font-semibold text-rose-600'
                      }
                    >
                      {d.status}
                    </span>
                    <div className="mt-0.5 text-[var(--text-muted)]">
                      {formatDateTime(d.deployedAt)}
                      {d.commitSha ? ` · ${d.commitSha.slice(0, 7)}` : ''}
                    </div>
                  </div>
                  {d.deploymentUrl && (
                    <a
                      href={d.deploymentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-700 hover:underline dark:text-cyan-300"
                    >
                      {d.deploymentUrl}
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
