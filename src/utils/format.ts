import type { ApplicationType, Platform } from '../types/api';

export function formatPlatformLabel(platform: Platform): string {
  switch (platform) {
    case 'ANDROID':
      return 'Android';
    case 'WINDOWS':
      return 'Windows';
    case 'MACOS':
      return 'macOS';
    case 'LINUX':
      return 'Linux';
    case 'WEB':
      return 'Web';
    case 'CROSS_PLATFORM':
      return 'Cross-platform';
    default:
      return 'Other';
  }
}

export function formatAppTypeLabel(type: ApplicationType): string {
  switch (type) {
    case 'ANDROID_APPLICATION':
      return 'Android application';
    case 'WEB_APPLICATION':
      return 'Web application';
    case 'DESKTOP_APPLICATION':
      return 'Desktop application';
    case 'FULL_STACK_APPLICATION':
      return 'Full-stack application';
    default:
      return 'Application';
  }
}

export function formatFileSize(bytes?: number | null): string {
  if (bytes === undefined || bytes === null || bytes < 0) {
    return 'Size unknown';
  }
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  const gb = mb / 1024;
  return `${gb.toFixed(2)} GB`;
}

export function formatDate(iso?: string | null): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function getAppAvailabilityLabel(app: {
  applicationType: ApplicationType;
  androidDownloadAvailable: boolean;
  windowsDownloadAvailable: boolean;
  otherDownloadAvailable: boolean;
  productionWebsiteUrl?: string;
}): string {
  const hasDownload =
    app.androidDownloadAvailable || app.windowsDownloadAvailable || app.otherDownloadAvailable;

  if (hasDownload && app.productionWebsiteUrl) {
    return 'Download + Web App';
  }
  if (hasDownload) {
    return 'Download available';
  }
  if (app.productionWebsiteUrl) {
    return 'Web App';
  }
  if (app.applicationType === 'ANDROID_APPLICATION') {
    return 'APK not available yet';
  }
  return 'Source repository';
}
