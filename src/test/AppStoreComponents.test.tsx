import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppCard } from '../components/AppCard';
import { GlassSelect } from '../components/GlassSelect';
import { ErrorState } from '../components/StateViews';
import { LibraryProvider, useLibrary } from '../context/LibraryContext';
import type { PublicApplicationSummary } from '../types/api';
import { formatFileSize, getAppAvailabilityLabel } from '../utils/format';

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
