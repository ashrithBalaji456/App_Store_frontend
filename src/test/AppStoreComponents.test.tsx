import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppCard } from '../components/AppCard';
import { FeaturedSpotlight } from '../components/FeaturedSpotlight';
import { GlassSelect } from '../components/GlassSelect';
import { MarkdownContent } from '../components/MarkdownContent';
import { ErrorState } from '../components/StateViews';
import { LibraryProvider, useLibrary } from '../context/LibraryContext';
import { ToastProvider } from '../context/ToastContext';
import type { PublicApplicationSummary } from '../types/api';
import { formatFileSize, getAppAvailabilityLabel, getDisplayAssetFileName } from '../utils/format';

describe('format utilities', () => {
  it('formats file sizes cleanly', () => {
    expect(formatFileSize(undefined)).toBe('Size unknown');
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(formatFileSize(10 * 1024 * 1024)).toBe('10.0 MB');
  });

  it('reports honest availability labels without faking downloads', () => {
    expect(
      getAppAvailabilityLabel({
        applicationType: 'ANDROID_APPLICATION',
        androidDownloadAvailable: false,
        windowsDownloadAvailable: false,
        otherDownloadAvailable: false,
      })
    ).toBe('APK not available yet');

    expect(
      getAppAvailabilityLabel({
        applicationType: 'ANDROID_APPLICATION',
        androidDownloadAvailable: true,
        windowsDownloadAvailable: false,
        otherDownloadAvailable: false,
      })
    ).toBe('Download available');

    expect(
      getAppAvailabilityLabel({
        applicationType: 'WEB_APPLICATION',
        androidDownloadAvailable: false,
        windowsDownloadAvailable: false,
        otherDownloadAvailable: false,
        productionWebsiteUrl: 'https://example.com',
      })
    ).toBe('Web App');
  });

  it('replaces generic app-debug.apk names with branded app and version filenames', () => {
    expect(getDisplayAssetFileName('daily-planner', '1.0.3', 'app-debug.apk')).toBe(
      'daily-planner-v1.0.3.apk'
    );
    expect(getDisplayAssetFileName('smart-sleep-timer', 'v1.0.0', 'app-release.apk')).toBe(
      'smart-sleep-timer-v1.0.0.apk'
    );
    expect(getDisplayAssetFileName('custom-tool', '2.1.0', 'custom-tool-win64.zip')).toBe(
      'custom-tool-win64.zip'
    );
  });
});

describe('AppCard', () => {
  it('displays APK not available yet for Android app without published APK', () => {
    const app: PublicApplicationSummary = {
      id: '1',
      name: 'Smart Sleep Timer',
      slug: 'smart-sleep-timer',
      shortDescription: 'Gentle audio fade-out timer for Android.',
      tags: ['sleep'],
      supportedPlatforms: ['ANDROID'],
      applicationType: 'ANDROID_APPLICATION',
      featured: false,
      androidDownloadAvailable: false,
      windowsDownloadAvailable: false,
      otherDownloadAvailable: false,
      totalDownloads: 0,
    };

    render(
      <MemoryRouter>
        <AppCard app={app} />
      </MemoryRouter>
    );

    expect(screen.getByText('Smart Sleep Timer')).toBeInTheDocument();
    expect(screen.getByText('APK not available yet')).toBeInTheDocument();
    expect(screen.queryByText('Get')).not.toBeInTheDocument();
  });

  it('displays version and Get button when download is available', () => {
    const app: PublicApplicationSummary = {
      id: '2',
      name: 'ClipMaster',
      slug: 'clipmaster',
      shortDescription: 'Desktop clipboard manager.',
      tags: [],
      supportedPlatforms: ['WINDOWS'],
      applicationType: 'DESKTOP_APPLICATION',
      featured: false,
      androidDownloadAvailable: false,
      windowsDownloadAvailable: true,
      otherDownloadAvailable: false,
      currentPublishedVersion: '1.2.0',
      totalDownloads: 42,
    };

    render(
      <MemoryRouter>
        <AppCard app={app} />
      </MemoryRouter>
    );

    expect(screen.getByText('v1.2.0')).toBeInTheDocument();
    expect(screen.getByText('Get')).toBeInTheDocument();
  });

  it('displays website users count for applications with a production website URL', () => {
    const webApp: PublicApplicationSummary = {
      id: '3',
      name: 'UptimeNest',
      slug: 'uptimenest',
      shortDescription: 'Website uptime monitor.',
      tags: ['developed-by-shashank'],
      supportedPlatforms: ['WEB'],
      applicationType: 'WEB_APPLICATION',
      featured: true,
      androidDownloadAvailable: false,
      windowsDownloadAvailable: false,
      otherDownloadAvailable: false,
      productionWebsiteUrl: 'https://pingpilot-frontend.pingpilot-api.workers.dev/',
      totalDownloads: 0,
      websiteVisits: 48,
    };

    render(
      <MemoryRouter>
        <AppCard app={webApp} />
      </MemoryRouter>
    );

    expect(screen.getByText('48 users')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /open/i })).toHaveAttribute(
      'href',
      'https://pingpilot-frontend.pingpilot-api.workers.dev/'
    );
  });
});

describe('LibraryContext', () => {
  function LibraryHarness() {
    const { items, saveApp, updateNotedVersion, removeApp } = useLibrary();
    return (
      <div>
        <button
          type="button"
          onClick={() =>
            saveApp({
              slug: 'focus-timer',
              name: 'Focus Timer',
              applicationType: 'ANDROID_APPLICATION',
              supportedPlatforms: ['ANDROID'],
            })
          }
        >
          Save
        </button>
        <button type="button" onClick={() => updateNotedVersion('focus-timer', '1.0.0')}>
          Note
        </button>
        <button type="button" onClick={() => removeApp('focus-timer')}>
          Remove
        </button>
        <span data-testid="count">{items.length}</span>
        <span data-testid="noted">{items[0]?.notedVersion ?? ''}</span>
      </div>
    );
  }

  it('persists saved apps and noted version to localStorage', () => {
    localStorage.clear();
    render(
      <LibraryProvider>
        <LibraryHarness />
      </LibraryProvider>
    );

    expect(screen.getByTestId('count')).toHaveTextContent('0');
    fireEvent.click(screen.getByText('Save'));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    fireEvent.click(screen.getByText('Note'));
    expect(screen.getByTestId('noted')).toHaveTextContent('1.0.0');
    fireEvent.click(screen.getByText('Remove'));
    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });
});

describe('ErrorState', () => {
  it('renders error message and retry handler', () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Backend offline" onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Backend offline');
    screen.getByRole('button', { name: /retry/i }).click();
    expect(onRetry).toHaveBeenCalledOnce();
  });
});

describe('GlassSelect', () => {
  it('opens curved listbox and selects an option', () => {
    const onChange = vi.fn();
    render(
      <GlassSelect
        ariaLabel="Category"
        value=""
        onChange={onChange}
        options={[
          { value: '', label: 'All categories' },
          { value: 'android-apps', label: 'Android Apps' },
        ]}
      />
    );

    const trigger = screen.getByRole('button', { name: 'Category' });
    fireEvent.click(trigger);
    const listbox = screen.getByRole('listbox', { name: 'Category' });
    expect(listbox).toHaveClass('rounded-2xl');
    fireEvent.click(screen.getByRole('option', { name: 'Android Apps' }));
    expect(onChange).toHaveBeenCalledWith('android-apps');
  });
});

describe('FeaturedSpotlight', () => {
  it('renders multiple featured apps with switcher pills and next/prev navigation', () => {
    const apps: PublicApplicationSummary[] = [
      {
        id: 'a1',
        name: 'Smart Sleep Timer',
        slug: 'smart-sleep-timer',
        shortDescription: 'Offline-first Android sleep timer.',
        tags: ['android'],
        supportedPlatforms: ['ANDROID'],
        applicationType: 'ANDROID_APPLICATION',
        featured: true,
        androidDownloadAvailable: true,
        windowsDownloadAvailable: false,
        otherDownloadAvailable: false,
        totalDownloads: 0,
        currentPublishedVersion: '1.0.0',
      },
      {
        id: 'a2',
        name: 'RailTrack India',
        slug: 'railway-tracking',
        shortDescription: 'Live Indian Railways & Metro companion.',
        tags: ['railways', 'metro'],
        supportedPlatforms: ['ANDROID', 'WEB'],
        applicationType: 'FULL_STACK_APPLICATION',
        featured: true,
        androidDownloadAvailable: true,
        windowsDownloadAvailable: false,
        otherDownloadAvailable: false,
        totalDownloads: 0,
        lastDeploymentStatus: 'SUCCESS',
      },
    ];

    render(
      <MemoryRouter>
        <ToastProvider>
          <LibraryProvider>
            <FeaturedSpotlight apps={apps} />
          </LibraryProvider>
        </ToastProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('1 / 2')).toBeInTheDocument();
    expect(screen.getAllByText('Smart Sleep Timer').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('RailTrack India').length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: /next featured application/i }));
    expect(screen.getByText('2 / 2')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /show featured application 1/i }));
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
  });
});

describe('MarkdownContent', () => {
  it('renders headings, nested bullets, bold text, inline code, and ordered lists cleanly without raw markers', () => {
    const sample = [
      '## Daily Planner v1.0.3',
      '### Highlights',
      '- **Native Android App** with `POST_NOTIFICATIONS` support.',
      '  - Displays **Priority** (`HIGH` / `LOW`).',
      '### Download & Install',
      '1. Download `app-debug.apk` from **Assets** below.',
    ].join('\n');

    render(<MarkdownContent content={sample} />);

    expect(screen.getByText('Daily Planner v1.0.3')).toBeInTheDocument();
    expect(screen.getByText('Highlights')).toBeInTheDocument();
    expect(screen.getByText('Native Android App').tagName).toBe('STRONG');
    expect(screen.getByText('POST_NOTIFICATIONS').tagName).toBe('CODE');
    expect(screen.getByText('app-debug.apk').tagName).toBe('CODE');
    expect(screen.queryByText(/##|###|\*\*/)).not.toBeInTheDocument();
  });
});
