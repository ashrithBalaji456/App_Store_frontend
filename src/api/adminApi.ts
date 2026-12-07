import { apiRequest } from './client';
import type {
  AdminApplicationResponse,
  AdminProfileResponse,
  ApplicationStatus,
  ApplicationType,
  ApplicationUpsertRequest,
  AssetRequest,
  AssetResponse,
  AuthResponse,
  CategoryRequest,
  CategoryResponse,
  ConnectGitHubRepoRequest,
  CreateVersionRequest,
  DashboardStatsResponse,
  DeploymentResponse,
  DeploymentStatus,
  DownloadStatsResponse,
  GitHubCommitResponse,
  GitHubReleaseSummaryResponse,
  GitHubRepositoryResponse,
  GitHubSyncResultResponse,
  ManualDeploymentRequest,
  PageResponse,
  Platform,
  RollbackRequest,
  ScreenshotRequest,
  ScreenshotResponse,
  UpdateVersionRequest,
  VersionResponse,
  WebhookEventSummary,
} from '../types/api';

export interface AdminAppsQuery {
  q?: string;
  category?: string;
  platform?: Platform | '';
  type?: ApplicationType | '';
  status?: ApplicationStatus | '';
  page?: number;
  size?: number;
}

export const adminApi = {
  login: (email: string, password: string) =>
    apiRequest<AuthResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: { email, password },
    }),

  logout: (refreshToken: string) =>
    apiRequest<void>('/api/v1/auth/logout', {
      method: 'POST',
      body: { refreshToken },
    }),

  me: () => apiRequest<AdminProfileResponse>('/api/v1/auth/me', { auth: true }),

  getDashboardStats: () =>
    apiRequest<DashboardStatsResponse>('/api/v1/admin/dashboard/stats', { auth: true }),

  getGlobalDownloadStats: (recentLimit = 10) =>
    apiRequest<DownloadStatsResponse>(`/api/v1/admin/downloads/stats?recentLimit=${recentLimit}`, { auth: true }),

  getAppDownloadStats: (appId: string, recentLimit = 15) =>
    apiRequest<DownloadStatsResponse>(`/api/v1/admin/apps/${appId}/downloads/stats?recentLimit=${recentLimit}`, {
      auth: true,
    }),

  listApps: (query: AdminAppsQuery = {}) => {
    const params = new URLSearchParams();
    if (query.q?.trim()) params.set('q', query.q.trim());
    if (query.category) params.set('category', query.category);
    if (query.platform) params.set('platform', query.platform);
    if (query.type) params.set('type', query.type);
    if (query.status) params.set('status', query.status);
    params.set('page', String(query.page ?? 0));
    params.set('size', String(query.size ?? 50));
    return apiRequest<PageResponse<AdminApplicationResponse>>(`/api/v1/admin/apps?${params.toString()}`, { auth: true });
  },

  getApp: (id: string) => apiRequest<AdminApplicationResponse>(`/api/v1/admin/apps/${id}`, { auth: true }),

  createApp: (payload: ApplicationUpsertRequest) =>
    apiRequest<AdminApplicationResponse>('/api/v1/admin/apps', {
      method: 'POST',
      body: payload,
      auth: true,
    }),

  updateApp: (id: string, payload: ApplicationUpsertRequest) =>
    apiRequest<AdminApplicationResponse>(`/api/v1/admin/apps/${id}`, {
      method: 'PUT',
      body: payload,
      auth: true,
    }),

  deleteApp: (id: string) =>
    apiRequest<void>(`/api/v1/admin/apps/${id}`, { method: 'DELETE', auth: true }),

  publishApp: (id: string) =>
    apiRequest<AdminApplicationResponse>(`/api/v1/admin/apps/${id}/publish`, { method: 'POST', auth: true }),

  unpublishApp: (id: string) =>
    apiRequest<AdminApplicationResponse>(`/api/v1/admin/apps/${id}/unpublish`, { method: 'POST', auth: true }),

  archiveApp: (id: string) =>
    apiRequest<AdminApplicationResponse>(`/api/v1/admin/apps/${id}/archive`, { method: 'POST', auth: true }),

  updateFeatured: (id: string, featured: boolean, featuredOrder?: number) =>
    apiRequest<AdminApplicationResponse>(`/api/v1/admin/apps/${id}/featured`, {
      method: 'PATCH',
      body: { featured, featuredOrder },
      auth: true,
    }),

  // Screenshots
  listScreenshots: (appId: string) =>
    apiRequest<ScreenshotResponse[]>(`/api/v1/admin/apps/${appId}/screenshots`, { auth: true }),

  addScreenshot: (appId: string, payload: ScreenshotRequest) =>
    apiRequest<ScreenshotResponse>(`/api/v1/admin/apps/${appId}/screenshots`, {
      method: 'POST',
      body: payload,
      auth: true,
    }),

  deleteScreenshot: (appId: string, screenshotId: string) =>
    apiRequest<void>(`/api/v1/admin/apps/${appId}/screenshots/${screenshotId}`, {
      method: 'DELETE',
      auth: true,
    }),

  // Categories
  listCategories: () => apiRequest<CategoryResponse[]>('/api/v1/admin/categories', { auth: true }),

  createCategory: (payload: CategoryRequest) =>
    apiRequest<CategoryResponse>('/api/v1/admin/categories', { method: 'POST', body: payload, auth: true }),

  updateCategory: (id: string, payload: CategoryRequest) =>
    apiRequest<CategoryResponse>(`/api/v1/admin/categories/${id}`, { method: 'PUT', body: payload, auth: true }),

  deleteCategory: (id: string) =>
    apiRequest<void>(`/api/v1/admin/categories/${id}`, { method: 'DELETE', auth: true }),

  // Versions & Assets
  listVersions: (appId: string) =>
    apiRequest<VersionResponse[]>(`/api/v1/admin/apps/${appId}/versions`, { auth: true }),

  createVersion: (appId: string, payload: CreateVersionRequest) =>
    apiRequest<VersionResponse>(`/api/v1/admin/apps/${appId}/versions`, {
      method: 'POST',
      body: payload,
      auth: true,
    }),

  updateVersion: (appId: string, versionId: string, payload: UpdateVersionRequest) =>
    apiRequest<VersionResponse>(`/api/v1/admin/apps/${appId}/versions/${versionId}`, {
      method: 'PUT',
      body: payload,
      auth: true,
    }),

  publishVersion: (appId: string, versionId: string) =>
    apiRequest<VersionResponse>(`/api/v1/admin/apps/${appId}/versions/${versionId}/publish`, {
      method: 'POST',
      auth: true,
    }),

  rollbackVersion: (appId: string, payload: RollbackRequest) =>
    apiRequest<VersionResponse>(`/api/v1/admin/apps/${appId}/versions/rollback`, {
      method: 'POST',
      body: payload,
      auth: true,
    }),

  deleteVersion: (appId: string, versionId: string) =>
    apiRequest<void>(`/api/v1/admin/apps/${appId}/versions/${versionId}`, { method: 'DELETE', auth: true }),

  addAsset: (appId: string, versionId: string, payload: AssetRequest) =>
    apiRequest<AssetResponse>(`/api/v1/admin/apps/${appId}/versions/${versionId}/assets`, {
      method: 'POST',
      body: payload,
      auth: true,
    }),

  deleteAsset: (appId: string, versionId: string, assetId: string) =>
    apiRequest<void>(`/api/v1/admin/apps/${appId}/versions/${versionId}/assets/${assetId}`, {
      method: 'DELETE',
      auth: true,
    }),

  // GitHub Integration
  getGitHubConnection: (appId: string) =>
    apiRequest<GitHubRepositoryResponse>(`/api/v1/admin/apps/${appId}/github`, { auth: true }),

  connectGitHub: (appId: string, payload: ConnectGitHubRepoRequest) =>
    apiRequest<GitHubRepositoryResponse>(`/api/v1/admin/apps/${appId}/github/connect`, {
      method: 'POST',
      body: payload,
      auth: true,
    }),

  syncGitHub: (appId: string) =>
    apiRequest<GitHubSyncResultResponse>(`/api/v1/admin/apps/${appId}/github/sync`, {
      method: 'POST',
      auth: true,
    }),

  getGitHubCommits: (appId: string, limit = 10) =>
    apiRequest<GitHubCommitResponse[]>(`/api/v1/admin/apps/${appId}/github/commits?limit=${limit}`, { auth: true }),

  getGitHubReleases: (appId: string, limit = 10) =>
    apiRequest<GitHubReleaseSummaryResponse[]>(`/api/v1/admin/apps/${appId}/github/releases?limit=${limit}`, {
      auth: true,
    }),

  disconnectGitHub: (appId: string) =>
    apiRequest<void>(`/api/v1/admin/apps/${appId}/github`, { method: 'DELETE', auth: true }),

  // Deployments & Webhooks
  listAllDeployments: (page = 0, size = 20) =>
    apiRequest<PageResponse<DeploymentResponse>>(`/api/v1/admin/deployments?page=${page}&size=${size}`, { auth: true }),

  listAppDeployments: (appId: string, page = 0, size = 20) =>
    apiRequest<PageResponse<DeploymentResponse>>(`/api/v1/admin/apps/${appId}/deployments?page=${page}&size=${size}`, {
      auth: true,
    }),

  recordManualDeployment: (appId: string, payload: ManualDeploymentRequest) =>
    apiRequest<DeploymentResponse>(`/api/v1/admin/apps/${appId}/deployments`, {
      method: 'POST',
      body: payload,
      auth: true,
    }),

  updateDeploymentStatus: (deploymentId: string, status: DeploymentStatus, deploymentUrl?: string) =>
    apiRequest<DeploymentResponse>(`/api/v1/admin/deployments/${deploymentId}/status`, {
      method: 'PATCH',
      body: { status, deploymentUrl },
      auth: true,
    }),

  listWebhookEvents: (page = 0, size = 20) =>
    apiRequest<PageResponse<WebhookEventSummary>>(`/api/v1/admin/webhooks/events?page=${page}&size=${size}`, {
      auth: true,
    }),
};
