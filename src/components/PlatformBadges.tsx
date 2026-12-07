import { Globe, Layers, Monitor, Smartphone, Terminal } from 'lucide-react';
import type { Platform } from '../types/api';
import { formatPlatformLabel } from '../utils/format';

export function PlatformIcon({ platform, className = 'h-3.5 w-3.5' }: { platform: Platform; className?: string }) {
  switch (platform) {
    case 'ANDROID':
      return <Smartphone className={className} aria-hidden="true" />;
    case 'WINDOWS':
    case 'MACOS':
      return <Monitor className={className} aria-hidden="true" />;
    case 'LINUX':
      return <Terminal className={className} aria-hidden="true" />;
    case 'WEB':
      return <Globe className={className} aria-hidden="true" />;
    default:
      return <Layers className={className} aria-hidden="true" />;
  }
}

export function PlatformBadges({
  platforms,
  max = 4,
}: {
  platforms: Platform[];
  max?: number;
}) {
  if (!platforms || platforms.length === 0) {
    return null;
  }
  const visible = platforms.slice(0, max);
  const extra = platforms.length - visible.length;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {visible.map((platform) => (
        <span
          key={platform}
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-edge)] bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)] backdrop-blur-sm"
        >
          <PlatformIcon platform={platform} className="h-3 w-3 text-cyan-600 dark:text-cyan-400" />
          {formatPlatformLabel(platform)}
        </span>
      ))}
      {extra > 0 && (
        <span className="text-xs font-medium text-[var(--text-muted)]">+{extra}</span>
      )}
    </div>
  );
}
