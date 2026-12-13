export type Platform =
  | 'ANDROID'
  | 'WINDOWS'
  | 'MACOS'
  | 'LINUX'
  | 'WEB'
  | 'CROSS_PLATFORM'
  | 'OTHER';

export type ApplicationType =
  | 'ANDROID_APPLICATION'
  | 'WEB_APPLICATION'
  | 'DESKTOP_APPLICATION'
  | 'FULL_STACK_APPLICATION'
  | 'OTHER';

export type ApplicationStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type VersionStatus = 'DRAFT' | 'AVAILABLE' | 'PUBLISHED' | 'ARCHIVED';
export type AssetFileType = 'APK' | 'AAB' | 'EXE' | 'MSI' | 'ZIP' | 'DMG' | 'DEB' | 'APPIMAGE' | 'OTHER';
export type StorageProvider = 'GITHUB_RELEASE' | 'EXTERNAL_URL' | 'S3' | 'GCS' | 'CLOUDFLARE_R2' | 'OTHER';
export type DeploymentProvider = 'VERCEL' | 'RENDER' | 'NETLIFY' | 'GITHUB_PAGES' | 'CLOUDFLARE_PAGES' | 'CUSTOM' | 'MANUAL';
export type DeploymentEnvironment = 'PRODUCTION' | 'PREVIEW' | 'STAGING';
export type DeploymentStatus = 'QUEUED' | 'BUILDING' | 'SUCCESS' | 'FAILED' | 'CANCELED';
export type GitHubSyncStatus = 'CONNECTED' | 'SYNCING' | 'SYNCED' | 'FAILED' | 'DISCONNECTED';

export interface FieldErrorDetail {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  code: string;
  message: string;
  path: string;
  fieldErrors?: FieldErrorDetail[];
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface PlatformInfoResponse {
  platformName: string;
  description: string;
}

export interface CategoryResponse {
  id: string;
  name: string;
  slug: string;
  description?: string;
  iconName?: string;
  displayOrder: number;
  publishedAppCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryRequest {
  name: string;
  slug?: string;
  description?: string;
  iconName?: string;
  displayOrder?: number;
}

export interface ScreenshotResponse {
  id: string;
  applicationId: string;
  imageUrl: string;
  caption?: string;
  platform?: Platform;
  displayOrder: number;
  createdAt: string;
}

export interface ScreenshotRequest {
  imageUrl: string;
  caption?: string;
  platform?: Platform;
  displayOrder?: number;
}

export interface PublicApplicationSummary {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  iconUrl?: string;
  categoryName?: string;
  categorySlug?: string;
  tags: string[];
  supportedPlatforms: Platform[];
  applicationType: ApplicationType;
  featured: boolean;
  featuredOrder?: number;
  productionWebsiteUrl?: string;
  androidDownloadAvailable: boolean;
  windowsDownloadAvailable: boolean;
  otherDownloadAvailable: boolean;
  currentPublishedVersion?: string;
  lastDeploymentStatus?: string;
  lastDeployedAt?: string;
  totalDownloads: number;
  websiteVisits?: number;
  publishedAt?: string;
}

export interface PublicApplicationDetail {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  detailedDescription?: string;
  iconUrl?: string;
  category?: CategoryResponse;
  tags: string[];
  supportedPlatforms: Platform[];
  applicationType: ApplicationType;
  featured: boolean;
  githubRepositoryUrl?: string;
  productionWebsiteUrl?: string;
  androidDownloadAvailable: boolean;
  windowsDownloadAvailable: boolean;
  otherDownloadAvailable: boolean;
  currentPublishedVersion?: string;
  currentPublishedVersionId?: string;
  releaseNotes?: string;
  lastDeployedCommitSha?: string;
  lastDeployedAt?: string;
  lastDeploymentUrl?: string;
  lastDeploymentStatus?: string;
  totalDownloads: number;
  websiteVisits?: number;
  publishedAt?: string;
  updatedAt: string;
  screenshots: ScreenshotResponse[];
}

export interface AdminApplicationResponse {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  detailedDescription?: string;
  iconUrl?: string;
  category?: CategoryResponse;
  tags: string[];
  supportedPlatforms: Platform[];
  applicationType: ApplicationType;
  status: ApplicationStatus;
  featured: boolean;
  featuredOrder?: number;
  githubRepositoryUrl?: string;
  githubOwner?: string;
  githubRepoName?: string;
  productionWebsiteUrl?: string;
  androidDownloadAvailable: boolean;
  windowsDownloadAvailable: boolean;
  otherDownloadAvailable: boolean;
  currentPublishedVersion?: string;
  currentPublishedVersionId?: string;
  latestAvailableVersion?: string;
  releaseNotes?: string;
  lastSuccessfulDeploymentId?: string;
  lastDeployedCommitSha?: string;
  lastDeployedAt?: string;
  lastDeploymentUrl?: string;
  lastDeploymentStatus?: string;
  totalDownloads: number;
  websiteVisits?: number;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  screenshots: ScreenshotResponse[];
}

export interface ApplicationUpsertRequest {
  name: string;
  slug?: string;
  shortDescription?: string;
  detailedDescription?: string;
  iconUrl?: string;
  categoryId?: string;
  tags?: string[];
  supportedPlatforms?: Platform[];
  applicationType: ApplicationType;
  status?: ApplicationStatus;
  featured?: boolean;
  featuredOrder?: number;
  githubRepositoryUrl?: string;
  githubOwner?: string;
  githubRepoName?: string;
  productionWebsiteUrl?: string;
  androidDownloadAvailable?: boolean;
  windowsDownloadAvailable?: boolean;
  otherDownloadAvailable?: boolean;
  releaseNotes?: string;
}

export interface AssetResponse {
  id: string;
  versionId: string;
  fileName: string;
  fileType: AssetFileType;
  platform: Platform;
  fileSize?: number;
  downloadUrl: string;
  storageProvider: StorageProvider;
  sha256Checksum?: string;
  downloadCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AssetRequest {
  fileName: string;
  fileType: AssetFileType;
  platform: Platform;
  fileSize?: number;
  downloadUrl: string;
  storageProvider?: StorageProvider;
  sha256Checksum?: string;
}

export interface VersionResponse {
  id: string;
  applicationId: string;
  versionNumber: string;
  releaseName?: string;
  releaseNotes?: string;
  releaseDate?: string;
  minimumSupportedVersion?: string;
  status: VersionStatus;
  currentPublished: boolean;
  githubReleaseUrl?: string;
  githubReleaseTag?: string;
  sourceVersionId?: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  assets: AssetResponse[];
}

export interface CreateVersionRequest {
  versionNumber: string;
  releaseName?: string;
  releaseNotes?: string;
  releaseDate?: string;
  minimumSupportedVersion?: string;
  status?: VersionStatus;
  githubReleaseUrl?: string;
  githubReleaseTag?: string;
}

export interface UpdateVersionRequest {
  versionNumber?: string;
  releaseName?: string;
  releaseNotes?: string;
  releaseDate?: string;
  minimumSupportedVersion?: string;
  githubReleaseUrl?: string;
  githubReleaseTag?: string;
}

export interface RollbackRequest {
  targetVersionId: string;
  newVersionNumber?: string;
  releaseName?: string;
  releaseNotes?: string;
  publishImmediately?: boolean;
}

export interface WebDeploymentUpdateInfo {
  live: boolean;
  productionWebsiteUrl?: string;
  deploymentUrl?: string;
  deploymentStatus?: string;
  deployedCommitSha?: string;
  deployedAt?: string;
}

export interface AppUpdateInfoResponse {
  applicationId: string;
  slug: string;
  name: string;
  applicationType: ApplicationType;
  installedVersion?: string;
  installedVersionProvided: boolean;
  updateAvailable?: boolean;
  latestVersion?: string;
  latestVersionId?: string;
  minimumSupportedVersion?: string;
  releaseNotes?: string;
  publishedAt?: string;
  downloadAssets: AssetResponse[];
  webDeployment: WebDeploymentUpdateInfo;
}

export interface PublicDeploymentStatusResponse {
  applicationId: string;
  applicationSlug: string;
  live: boolean;
  provider?: DeploymentProvider;
  environment: DeploymentEnvironment;
  status?: DeploymentStatus;
  deploymentUrl?: string;
  productionWebsiteUrl?: string;
  commitSha?: string;
  deployedAt?: string;
}

export interface DeploymentResponse {
  id: string;
  applicationId: string;
  applicationSlug: string;
  provider: DeploymentProvider;
  environment: DeploymentEnvironment;
  commitSha?: string;
  branch?: string;
  deploymentUrl?: string;
  status: DeploymentStatus;
  deployedAt: string;
  providerDeploymentId?: string;
  metadata?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ManualDeploymentRequest {
  provider: DeploymentProvider;
  environment: DeploymentEnvironment;
  status: DeploymentStatus;
  commitSha?: string;
  branch?: string;
  deploymentUrl?: string;
  providerDeploymentId?: string;
  deployedAt?: string;
  metadata?: string;
}

export interface DownloadLinkResponse {
  assetId: string;
  applicationId: string;
  applicationSlug: string;
  versionId: string;
  versionNumber: string;
  fileName: string;
  fileType: AssetFileType;
  platform: Platform;
  fileSize?: number;
  sha256Checksum?: string;
  downloadUrl: string;
}

export interface WebsiteVisitResponse {
  applicationId: string;
  slug: string;
  productionWebsiteUrl: string;
  websiteVisits: number;
}

export interface DownloadStatsResponse {
  applicationId?: string;
  totalDownloads: number;
  downloadsByPlatform: { platform: Platform; count: number }[];
  downloadsByVersion: { versionId: string; versionNumber: string; count: number }[];
  recentDownloads: {
    id: string;
    applicationId: string;
    applicationSlug: string;
    versionId: string;
    versionNumber: string;
    assetId: string;
    fileName: string;
    platform: Platform;
    downloadedAt: string;
  }[];
}

export interface DashboardStatsResponse {
  totalApplications: number;
  publishedApplications: number;
  draftApplications: number;
  archivedApplications: number;
  totalVersions: number;
  totalAssets: number;
  totalDownloads: number;
  totalWebsiteVisits?: number;
  totalCategories: number;
  totalDeployments: number;
}

export interface AdminProfileResponse {
  id: string;
  email: string;
  displayName: string;
  role: 'ADMIN' | 'SUPER_ADMIN';
  lastLoginAt?: string;
  createdAt: string;
}

export interface AuthResponse {
  tokenType: string;
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
  admin: AdminProfileResponse;
}

export interface GitHubRepositoryResponse {
  id: string;
  applicationId: string;
  repositoryUrl: string;
  owner: string;
  repoName: string;
  defaultBranch?: string;
  syncStatus: GitHubSyncStatus;
  autoSyncEnabled: boolean;
  autoPublishReleases: boolean;
  lastSyncedAt?: string;
  lastSyncError?: string;
  latestCommitSha?: string;
  latestCommitMessage?: string;
  latestCommitAt?: string;
  latestReleaseTag?: string;
  webhookConfigured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ConnectGitHubRepoRequest {
  repositoryUrl: string;
  owner?: string;
  repoName?: string;
  defaultBranch?: string;
  autoSyncEnabled?: boolean;
  autoPublishReleases?: boolean;
  webhookConfigured?: boolean;
}

export interface GitHubSyncResultResponse {
  repository: GitHubRepositoryResponse;
  releasesDiscovered: number;
  versionsCreated: number;
  versionsUpdated: number;
  tagsDiscovered: string[];
}

export interface GitHubCommitResponse {
  sha: string;
  message?: string;
  authorName?: string;
  committedAt?: string;
  htmlUrl?: string;
}

export interface GitHubReleaseSummaryResponse {
  id: number;
  tagName: string;
  name?: string;
  draft: boolean;
  prerelease: boolean;
  publishedAt?: string;
  htmlUrl?: string;
  assetCount: number;
}

export interface WebhookEventSummary {
  id: string;
  source: string;
  eventType: string;
  deliveryId?: string;
  signatureValid: boolean;
  processingStatus: string;
  applicationId?: string;
  errorMessage?: string;
  receivedAt: string;
  processedAt?: string;
}
