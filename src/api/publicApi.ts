import { API_BASE_URL, apiRequest } from './client';
import type {
  ApplicationType,
  AppUpdateInfoResponse,
  AssetResponse,
  CategoryResponse,
  DownloadLinkResponse,
  PageResponse,
  Platform,
  PlatformInfoResponse,
  PublicApplicationDetail,
  PublicApplicationSummary,
  PublicDeploymentStatusResponse,
  ScreenshotResponse,
  VersionResponse,
  WebsiteVisitResponse,
} from '../types/api';

export interface PublicAppsQuery {
  q?: string;
  category?: string;
  platform?: Platform | '';
  type?: ApplicationType | '';
  featured?: boolean;
  page?: number;
  size?: number;
  sortBy?: 'publishedAt' | 'name' | 'totalDownloads' | 'updatedAt';
  sortDir?: 'asc' | 'desc';
}

const ANON_SESSION_KEY = 'ashrith_store_anon_session_v1';

export function getAnonymousSessionId(): string {
  try {
    let id = localStorage.getItem(ANON_SESSION_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(ANON_SESSION_KEY, id);
    }
    return id;
  } catch {
    return 'browser-session';
  }
}

export const publicApi = {
  getPlatformInfo: () => apiRequest<PlatformInfoResponse>('/api/v1/public/platform'),

  getCategories: () => apiRequest<CategoryResponse[]>('/api/v1/public/categories'),

  getFeaturedApps: () => apiRequest<PublicApplicationSummary[]>('/api/v1/public/apps/featured'),

  listApps: (query: PublicAppsQuery = {}) => {
    const params = new URLSearchParams();
    if (query.q?.trim()) params.set('q', query.q.trim());
    if (query.category) params.set('category', query.category);
    if (query.platform) params.set('platform', query.platform);
    if (query.type) params.set('type', query.type);
    if (query.featured !== undefined) params.set('featured', String(query.featured));
    if (query.page !== undefined) params.set('page', String(query.page));
    if (query.size !== undefined) params.set('size', String(query.size));
    if (query.sortBy) params.set('sortBy', query.sortBy);
    if (query.sortDir) params.set('sortDir', query.sortDir);
    const qs = params.toString();
    return apiRequest<PageResponse<PublicApplicationSummary>>(`/api/v1/public/apps${qs ? `?${qs}` : ''}`);
  },

  getAppBySlug: (slug: string) =>
    apiRequest<PublicApplicationDetail>(`/api/v1/public/apps/${encodeURIComponent(slug)}`),

  getScreenshots: (slug: string) =>
    apiRequest<ScreenshotResponse[]>(`/api/v1/public/apps/${encodeURIComponent(slug)}/screenshots`),

  getVersions: (slug: string) =>
    apiRequest<VersionResponse[]>(`/api/v1/public/apps/${encodeURIComponent(slug)}/versions`),

  getLatestVersion: (slug: string) =>
    apiRequest<VersionResponse>(`/api/v1/public/apps/${encodeURIComponent(slug)}/versions/latest`),

  getAssets: (slug: string, platform?: Platform) => {
    const qs = platform ? `?platform=${platform}` : '';
    return apiRequest<AssetResponse[]>(`/api/v1/public/apps/${encodeURIComponent(slug)}/assets${qs}`);
  },

  getLatestDeployment: (slug: string) =>
    apiRequest<PublicDeploymentStatusResponse>(
      `/api/v1/public/apps/${encodeURIComponent(slug)}/deployments/latest`
    ),

  listAllUpdates: (platform?: Platform) => {
    const qs = platform ? `?platform=${platform}` : '';
    return apiRequest<AppUpdateInfoResponse[]>(`/api/v1/public/updates${qs}`);
  },

  checkAppUpdate: (slug: string, installedVersion?: string) => {
    const params = new URLSearchParams();
    if (installedVersion?.trim()) params.set('installedVersion', installedVersion.trim());
    const qs = params.toString();
    return apiRequest<AppUpdateInfoResponse>(
      `/api/v1/public/apps/${encodeURIComponent(slug)}/updates${qs ? `?${qs}` : ''}`
    );
  },

  checkBatchUpdates: (apps: { slug: string; installedVersion?: string }[]) =>
    apiRequest<AppUpdateInfoResponse[]>('/api/v1/public/updates/check', {
      method: 'POST',
      body: { apps },
    }),

  getDirectDownloadUrl: (slug: string, versionId: string, assetId: string) =>
    `${API_BASE_URL}/api/v1/public/apps/${encodeURIComponent(slug)}/versions/${encodeURIComponent(versionId)}/assets/${encodeURIComponent(assetId)}/file?session=${encodeURIComponent(getAnonymousSessionId())}`,

  resolveDownloadLink: (slug: string, versionId: string, assetId: string) =>
    apiRequest<DownloadLinkResponse>(
      `/api/v1/public/apps/${encodeURIComponent(slug)}/versions/${versionId}/assets/${assetId}/download?redirect=false`,
      {
        headers: {
          'X-Anonymous-Session': getAnonymousSessionId(),
        },
      }
    ),

  recordWebsiteVisit: async (slug: string): Promise<WebsiteVisitResponse> => {
    const res = await fetch(
      `${API_BASE_URL}/api/v1/public/apps/${encodeURIComponent(slug)}/website/visit`,
      {
        method: 'POST',
        keepalive: true,
        headers: {
          'X-Anonymous-Session': getAnonymousSessionId(),
        },
      }
    );
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as WebsiteVisitResponse;
  },
};
