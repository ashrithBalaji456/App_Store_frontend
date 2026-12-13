import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  GitBranch,
  Info,
  Share2,
  Smartphone,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { publicApi } from '../api/publicApi';
import { AppCard } from '../components/AppCard';
import { AppIcon } from '../components/AppIcon';
import { MarkdownContent } from '../components/MarkdownContent';
import { PlatformBadges } from '../components/PlatformBadges';
import { ScreenshotGallery } from '../components/ScreenshotGallery';
import { SeoHead } from '../components/SeoHead';
import { ErrorState } from '../components/StateViews';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import type { AssetResponse, VersionResponse } from '../types/api';
import {
  formatAppTypeLabel,
  formatDate,
  formatDateTime,
  formatFileSize,
  formatPlatformLabel,
  getDisplayAssetFileName,
} from '../utils/format';
import { trackWebsiteVisit } from '../utils/websiteVisit';

export default function AppDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { isSaved, toggleApp } = useLibrary();
  const toast = useToast();

  const [downloadingAssetId, setDownloadingAssetId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showAllVersions, setShowAllVersions] = useState(false);
  const [showAndroidGuide, setShowAndroidGuide] = useState(false);

  const appQuery = useQuery({
    queryKey: ['public', 'app', slug],
    queryFn: () => publicApi.getAppBySlug(slug),
    enabled: Boolean(slug),
  });

  const versionsQuery = useQuery({
    queryKey: ['public', 'app', slug, 'versions'],
    queryFn: () => publicApi.getVersions(slug),
    enabled: Boolean(slug) && appQuery.isSuccess,
  });

  const deploymentQuery = useQuery({
    queryKey: ['public', 'app', slug, 'deployment'],
    queryFn: () => publicApi.getLatestDeployment(slug),
    enabled: Boolean(slug) && appQuery.isSuccess,
  });

  const categorySlug = appQuery.data?.category?.slug;
  const relatedQuery = useQuery({
    queryKey: ['public', 'apps', 'related', categorySlug],
    queryFn: () => publicApi.listApps({ category: categorySlug, size: 5 }),
    enabled: Boolean(categorySlug),
  });

  const app = appQuery.data;
  const versions = versionsQuery.data ?? [];
  const currentVersion: VersionResponse | undefined = useMemo(() => {
    if (versions.length === 0) return undefined;
    return versions.find((v) => v.currentPublished) ?? versions[0];
  }, [versions]);

  const previousVersions = useMemo(() => {
    if (!currentVersion) return [];
    return versions.filter((v) => v.id !== currentVersion.id);
  }, [versions, currentVersion]);

  const currentAssets = currentVersion?.assets ?? [];
  const hasAndroidApk = currentAssets.some(
    (a) => a.fileType === 'APK' || a.platform === 'ANDROID'
  );
  const relatedApps = (relatedQuery.data?.content ?? [])
    .filter((item) => item.slug !== slug)
    .slice(0, 4);

  const handleCopy = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success(`${label} copied`, 'Copied to clipboard.');
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      toast.error('Clipboard unavailable');
    }
  };

  const handleDownloadAsset = (versionId: string, asset: AssetResponse, versionNumber?: string) => {
    setDownloadingAssetId(asset.id);
    try {
      const effectiveVersion = versionNumber ?? currentVersion?.versionNumber ?? '';
      const displayName = getDisplayAssetFileName(app?.slug ?? slug, effectiveVersion, asset.fileName);
      const directUrl = publicApi.getDirectDownloadUrl(slug, versionId, asset.id);

      const anchor = document.createElement('a');
      anchor.href = directUrl;
      anchor.download = displayName;
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      toast.success(
        'Download started',
        effectiveVersion ? `${displayName} (v${effectiveVersion})` : displayName
      );
    } catch (err) {
      toast.error('Download failed', (err as Error).message || 'Download could not be started.');
    } finally {
      window.setTimeout(() => setDownloadingAssetId(null), 600);
    }
  };

  if (appQuery.isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-5 w-32 rounded bg-slate-300/40 dark:bg-slate-700/40" />
        <div className="glass-panel h-44 rounded-3xl" />
        <div className="glass-panel h-64 rounded-3xl" />
      </div>
    );
  }

  if (appQuery.isError || !app) {
    return (
      <div className="space-y-4">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Explore
        </Link>
        <ErrorState
          title="Application unavailable"
          message={(appQuery.error as Error)?.message ?? 'This application could not be found.'}
          onRetry={() => appQuery.refetch()}
        />
      </div>
    );
  }

  const saved = isSaved(app.slug);
  const deployment = deploymentQuery.data;
  const primaryAsset = currentAssets[0];

  return (
    <div className="space-y-6 sm:space-y-10">
      <SeoHead
        title={app.name}
        description={app.shortDescription ?? `${app.name} — ${formatAppTypeLabel(app.applicationType)} on Ashrith_Store.`}
        path={`/apps/${app.slug}`}
        imageUrl={app.iconUrl}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: app.name,
          description: app.shortDescription ?? app.detailedDescription ?? '',
          applicationCategory: app.category?.name ?? formatAppTypeLabel(app.applicationType),
          operatingSystem: app.supportedPlatforms.join(', '),
          softwareVersion: app.currentPublishedVersion ?? undefined,
          url: window.location.href,
        }}
      />

      <div>
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Explore Apps
        </Link>
      </div>

      {/* Application Header */}
      <section className="glass-panel-strong rounded-3xl p-4 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
          <div className="flex items-start gap-3.5 sm:gap-5">
            <AppIcon
              name={app.name}
              iconUrl={app.iconUrl}
              size="lg"
              className="h-16 w-16 rounded-2xl sm:h-24 sm:w-24 sm:rounded-3xl"
            />
            <div className="min-w-0 max-w-2xl flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                  {app.name}
                </h1>
                {app.currentPublishedVersion && (
                  <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-xs font-medium text-cyan-800 dark:text-cyan-200">
                    v{app.currentPublishedVersion}
                  </span>
                )}
                {app.tags
                  ?.filter((t) => t.toLowerCase().startsWith('developed-by-'))
                  .map((tag) => {
                    const author = tag
                      .slice('developed-by-'.length)
                      .split('-')
                      .filter(Boolean)
                      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
                      .join(' ');
                    return (
                      <span
                        key={tag}
                        className="rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3 py-0.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200"
                      >
                        Developed by {author}
                      </span>
                    );
                  })}
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--text-muted)] sm:text-sm">
                {app.category ? (
                  <Link
                    to={`/explore?category=${encodeURIComponent(app.category.slug)}`}
                    className="font-medium text-cyan-700 hover:underline dark:text-cyan-300"
                  >
                    {app.category.name}
                  </Link>
                ) : (
                  <span>{formatAppTypeLabel(app.applicationType)}</span>
                )}
                <span>·</span>
                <span>Updated {formatDate(app.updatedAt)}</span>
                {app.totalDownloads > 0 && (
                  <>
                    <span>·</span>
                    <span className="tabular-nums">{app.totalDownloads.toLocaleString()} downloads</span>
                  </>
                )}
                {app.productionWebsiteUrl && (
                  <>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums text-[var(--text-secondary)]">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      {(app.websiteVisits ?? 0).toLocaleString()} website{' '}
                      {(app.websiteVisits ?? 0) === 1 ? 'user' : 'users'}
                    </span>
                  </>
                )}
              </div>

              {app.shortDescription && (
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:mt-3 sm:text-base">
                  {app.shortDescription}
                </p>
              )}

              <div className="mt-3 sm:mt-4">
                <PlatformBadges platforms={app.supportedPlatforms} />
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center lg:shrink-0">
            {primaryAsset && currentVersion && (
              <button
                type="button"
                disabled={downloadingAssetId === primaryAsset.id}
                onClick={() => handleDownloadAsset(currentVersion.id, primaryAsset)}
                className="liquid-btn-primary col-span-2 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold disabled:opacity-60 sm:col-span-1"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {downloadingAssetId === primaryAsset.id
                  ? 'Preparing...'
                  : `Download ${primaryAsset.fileType}`}
              </button>
            )}

            {app.productionWebsiteUrl && (
              <a
                href={app.productionWebsiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWebsiteVisit(app.slug)}
                className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold ${
                  primaryAsset ? 'liquid-btn-secondary' : 'liquid-btn-primary col-span-2 sm:col-span-1'
                }`}
              >
                Open Website
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}

            <button
              type="button"
              onClick={() => {
                toggleApp({
                  slug: app.slug,
                  name: app.name,
                  iconUrl: app.iconUrl,
                  categoryName: app.category?.name,
                  applicationType: app.applicationType,
                  supportedPlatforms: app.supportedPlatforms,
                });
                toast.success(saved ? 'Removed from Library' : 'Saved to Library', app.name);
              }}
              aria-pressed={saved}
              className="liquid-btn-secondary inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2.5 text-sm font-medium"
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

            <button
              type="button"
              onClick={() => handleCopy('share', window.location.href, 'Link')}
              aria-label="Copy shareable link"
              className="liquid-btn-secondary inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2.5 text-sm font-medium"
            >
              {copiedKey === 'share' ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  Share
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Screenshots */}
      <ScreenshotGallery appName={app.name} screenshots={app.screenshots} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column */}
        <div className="space-y-8 lg:col-span-2">
          <section aria-labelledby="downloads-heading" className="space-y-4">
            <h2 id="downloads-heading" className="text-lg font-semibold text-[var(--text-primary)]">
              Downloads & Availability
            </h2>

            {currentVersion && currentAssets.length > 0 ? (
              <div className="space-y-3">
                {currentAssets.map((asset) => (
                  <div
                    key={asset.id}
                    className="glass-panel flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate font-medium text-[var(--text-primary)]">
                          {getDisplayAssetFileName(app.slug, currentVersion.versionNumber, asset.fileName)}
                        </span>
                        <span className="rounded-md bg-cyan-500/15 px-1.5 py-0.5 font-mono text-xs text-cyan-800 dark:text-cyan-200">
                          {asset.fileType}
                        </span>
                        <span className="rounded-md bg-[var(--bg-subtle)] px-1.5 py-0.5 text-xs text-[var(--text-secondary)]">
                          {formatPlatformLabel(asset.platform)}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
                        <span>Version {currentVersion.versionNumber}</span>
                        <span>·</span>
                        <span>{formatFileSize(asset.fileSize)}</span>
                        {asset.sha256Checksum && (
                          <>
                            <span>·</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(asset.id, asset.sha256Checksum!, 'SHA-256 checksum')}
                              className="inline-flex items-center gap-1 font-mono hover:text-[var(--text-primary)]"
                              title="Copy SHA-256 checksum"
                            >
                              SHA-256: {asset.sha256Checksum.slice(0, 12)}...
                              {copiedKey === asset.id ? (
                                <Check className="h-3 w-3 text-emerald-600" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={downloadingAssetId === asset.id}
                      onClick={() => handleDownloadAsset(currentVersion.id, asset)}
                      className="liquid-btn-primary inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-60"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      {downloadingAssetId === asset.id ? 'Starting...' : 'Download'}
                    </button>
                  </div>
                ))}

                {hasAndroidApk && (
                  <div className="glass-panel overflow-hidden rounded-2xl">
                    <button
                      type="button"
                      onClick={() => setShowAndroidGuide((v) => !v)}
                      aria-expanded={showAndroidGuide}
                      className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-[var(--text-primary)]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Smartphone className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                        How to install Android APK files
                      </span>
                      {showAndroidGuide ? (
                        <ChevronUp className="h-4 w-4 text-[var(--text-muted)]" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" />
                      )}
                    </button>
                    {showAndroidGuide && (
                      <ol className="list-decimal space-y-1.5 border-t border-[var(--border-edge)] px-8 py-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        <li>Download the `.apk` file to your Android device.</li>
                        <li>
                          Verify the SHA-256 checksum above if you want to confirm file integrity before installing.
                        </li>
                        <li>
                          Open the downloaded APK from your browser or Files app. If prompted, allow your browser or file manager to <strong>Install unknown apps</strong> in Android Settings.
                        </li>
                        <li>
                          Android may display a Google Play Protect prompt for apps outside Google Play. If Play Protect blocks browser/file-manager sideloading due to Notification Access or a debug-signed APK, developer builds can be installed over USB using <code className="rounded bg-[var(--bg-subtle)] px-1 py-0.5 font-mono text-[11px]">adb install app.apk</code>, or only proceed with trusted builds you verified yourself.
                        </li>
                      </ol>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="glass-panel flex items-start gap-3 rounded-2xl p-4">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {formatAppTypeLabel(app.applicationType)}
                  </p>
                  <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                    {app.applicationType === 'ANDROID_APPLICATION'
                      ? 'APK not available yet. When a release package is published, the download option will appear here automatically.'
                      : app.productionWebsiteUrl
                        ? 'This application runs directly in the browser via the Open Website button above.'
                        : 'No downloadable installer or APK has been published yet.'}
                  </p>
                </div>
              </div>
            )}
          </section>

          {app.detailedDescription && (
            <section aria-labelledby="about-heading" className="space-y-2.5">
              <h2 id="about-heading" className="text-lg font-semibold text-[var(--text-primary)]">
                About this application
              </h2>
              <div className="glass-panel rounded-3xl p-4 sm:p-5">
                <MarkdownContent content={app.detailedDescription} />
              </div>
            </section>
          )}

          {versions.length > 0 && (
            <section aria-labelledby="versions-heading" className="space-y-3">
              <h2 id="versions-heading" className="text-lg font-semibold text-[var(--text-primary)]">
                Version History & Release Notes
              </h2>

              {currentVersion && (
                <div className="glass-panel rounded-3xl p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                        v{currentVersion.versionNumber}
                      </span>
                      <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-xs font-medium text-cyan-800 dark:text-cyan-200">
                        Latest
                      </span>
                      {currentVersion.releaseName && (
                        <span className="text-sm text-[var(--text-secondary)]">
                          {currentVersion.releaseName}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-[var(--text-muted)]">
                      {formatDate(currentVersion.publishedAt ?? currentVersion.releaseDate)}
                    </span>
                  </div>
                  {currentVersion.releaseNotes && (
                    <MarkdownContent content={currentVersion.releaseNotes} className="mt-3" />
                  )}
                </div>
              )}

              {previousVersions.length > 0 && (
                <div className="glass-panel overflow-hidden rounded-3xl">
                  <button
                    type="button"
                    onClick={() => setShowAllVersions((v) => !v)}
                    aria-expanded={showAllVersions}
                    className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-[var(--text-primary)]"
                  >
                    <span>Previous versions ({previousVersions.length})</span>
                    {showAllVersions ? (
                      <ChevronUp className="h-4 w-4 text-[var(--text-muted)]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" />
                    )}
                  </button>
                  {showAllVersions && (
                    <div className="divide-y divide-[var(--border-edge)] border-t border-[var(--border-edge)]">
                      {previousVersions.map((ver) => (
                        <div key={ver.id} className="space-y-2 p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm font-medium text-[var(--text-primary)]">
                                v{ver.versionNumber}
                              </span>
                              {ver.releaseName && (
                                <span className="text-xs text-[var(--text-secondary)]">
                                  {ver.releaseName}
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-[var(--text-muted)]">
                              {formatDate(ver.publishedAt ?? ver.releaseDate)}
                            </span>
                          </div>
                          {ver.releaseNotes && (
                            <MarkdownContent content={ver.releaseNotes} compact />
                          )}
                          {ver.assets.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-1">
                              {ver.assets.map((asset) => (
                                <button
                                  key={asset.id}
                                  type="button"
                                  onClick={() => handleDownloadAsset(ver.id, asset, ver.versionNumber)}
                                  className="liquid-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium"
                                >
                                  <Download className="h-3 w-3" />
                                  {getDisplayAssetFileName(app.slug, ver.versionNumber, asset.fileName)} ({formatFileSize(asset.fileSize)})
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>
          )}
        </div>

        {/* Right Sidebar */}
        <aside className="space-y-6">
          {(app.productionWebsiteUrl || deployment?.live) && (
            <div className="glass-panel space-y-3 rounded-2xl p-5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Web Deployment
              </h2>
              {deployment?.live ? (
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Production Live</span>
                </div>
              ) : (
                <p className="text-xs text-[var(--text-muted)]">
                  Status: {deployment?.status ?? 'Configured'}
                </p>
              )}

              {deployment?.commitSha && (
                <div className="text-xs text-[var(--text-secondary)]">
                  <span className="text-[var(--text-muted)]">Commit: </span>
                  <span className="font-mono">{deployment.commitSha.slice(0, 7)}</span>
                </div>
              )}
              {deployment?.deployedAt && (
                <div className="text-xs text-[var(--text-muted)]">
                  Deployed {formatDateTime(deployment.deployedAt)}
                </div>
              )}
              {(app.productionWebsiteUrl || deployment?.deploymentUrl) && (
                <a
                  href={app.productionWebsiteUrl ?? deployment?.deploymentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWebsiteVisit(app.slug)}
                  className="liquid-btn-secondary inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
                >
                  Open Website
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}

          <div className="glass-panel space-y-3 rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Details</h2>
            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-[var(--text-muted)]">Type</dt>
                <dd className="font-medium text-[var(--text-primary)]">
                  {formatAppTypeLabel(app.applicationType)}
                </dd>
              </div>
              {app.category && (
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">Category</dt>
                  <dd className="font-medium text-[var(--text-primary)]">{app.category.name}</dd>
                </div>
              )}
              {app.currentPublishedVersion && (
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">Published Version</dt>
                  <dd className="font-mono font-medium text-[var(--text-primary)]">
                    v{app.currentPublishedVersion}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <dt className="text-[var(--text-muted)]">Published</dt>
                <dd className="text-[var(--text-secondary)]">{formatDate(app.publishedAt)}</dd>
              </div>
            </dl>

            {app.githubRepositoryUrl && (
              <a
                href={app.githubRepositoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-btn-secondary mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
              >
                <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                View Source on GitHub
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}

            {app.tags && app.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {app.tags.map((tag) => {
                  const isContributor = tag.toLowerCase().startsWith('developed-by-');
                  return (
                    <span
                      key={tag}
                      className={
                        isContributor
                          ? 'rounded-lg border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-200'
                          : 'rounded-lg bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]'
                      }
                    >
                      #{tag}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>

      {relatedApps.length > 0 && (
        <section aria-labelledby="related-heading" className="space-y-4">
          <h2 id="related-heading" className="text-lg font-semibold text-[var(--text-primary)]">
            More in {app.category?.name}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedApps.map((item) => (
              <AppCard key={item.id} app={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
