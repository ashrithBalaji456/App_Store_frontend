import { useState } from 'react';

interface AppIconProps {
  name: string;
  iconUrl?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AppIconProps['size']>, string> = {
  sm: 'h-10 w-10 rounded-xl text-sm',
  md: 'h-14 w-14 rounded-2xl text-lg',
  lg: 'h-20 w-20 rounded-2xl text-2xl',
  xl: 'h-24 w-24 rounded-3xl text-3xl',
};

const PALETTES = [
  'bg-gradient-to-br from-cyan-500/25 via-sky-500/20 to-indigo-500/25 text-cyan-800 dark:text-cyan-200 border-cyan-400/40',
  'bg-gradient-to-br from-emerald-500/25 via-teal-500/20 to-cyan-500/25 text-emerald-800 dark:text-emerald-200 border-emerald-400/40',
  'bg-gradient-to-br from-indigo-500/25 via-violet-500/20 to-fuchsia-500/25 text-indigo-800 dark:text-indigo-200 border-indigo-400/40',
  'bg-gradient-to-br from-amber-500/25 via-orange-500/20 to-rose-500/25 text-amber-900 dark:text-amber-200 border-amber-400/40',
  'bg-gradient-to-br from-fuchsia-500/25 via-pink-500/20 to-rose-500/25 text-fuchsia-900 dark:text-fuchsia-200 border-fuchsia-400/40',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'A';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function getPaletteIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return hash % PALETTES.length;
}

export function AppIcon({ name, iconUrl, size = 'md', className = '' }: AppIconProps) {
  const [imgError, setImgError] = useState(false);

  if (iconUrl && !imgError) {
    return (
      <img
        src={iconUrl}
        alt={`${name} icon`}
        loading="lazy"
        onError={() => setImgError(true)}
        className={`${SIZE_CLASSES[size]} shrink-0 border border-[var(--border-hairline)] bg-[var(--bg-subtle)] object-cover shadow-md ${className}`}
      />
    );
  }

  const palette = PALETTES[getPaletteIndex(name)];
  return (
    <div
      aria-hidden="true"
      className={`${SIZE_CLASSES[size]} ${palette} flex shrink-0 items-center justify-center border font-bold tracking-tight shadow-inner backdrop-blur-md select-none ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
