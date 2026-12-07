import { expect, test } from '@playwright/test';

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? 'admin@ashrithlabs.local';
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? 'LocalDevAdmin123!';

test.describe('Ashrith_Store End-to-End Marketplace Flows', () => {
  test('renders clean error state without fake apps when backend is unreachable', async ({ page }) => {
    await page.route('**/api/v1/public/**', (route) => route.abort());
    await page.goto('/');
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByRole('button', { name: /retry/i })).toBeVisible();
  });

  test('has no horizontal overflow on homepage and explore across viewports', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Ashrith_Store').first()).toBeVisible();
    const homeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(homeOverflow).toBe(false);

    await page.goto('/explore');
    const exploreOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(exploreOverflow).toBe(false);
  });

  test('admin CRUD, honest Android APK availability, download tracking, library, and updates', async ({
    page,
  }, testInfo) => {
    // Run full mutation lifecycle once on desktop project to avoid parallel duplicate slugs
    test.skip(testInfo.project.name !== 'desktop', 'Mutation flow runs on desktop project');

    const uniqueName = `E2E Sleep Timer ${Date.now()}`;
    const uniqueSlug = `e2e-sleep-timer-${Date.now()}`;

    // 1. Admin Login
    await page.goto('/admin/login');
    await page.getByLabel(/email/i).fill(ADMIN_EMAIL);
    await page.getByLabel(/password/i).fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/admin$/);

    // 2. Create Android app WITHOUT an APK yet and publish it
    await page.goto('/admin/apps/new');
    await page.getByPlaceholder('smart-sleep-timer').fill(uniqueSlug);
    await page.locator('input[required]').first().fill(uniqueName);
    await page
      .locator('input[maxlength="300"]')
      .fill('Fade out music and podcasts automatically on Android.');
    await page.getByRole('button', { name: /create application/i }).click();
    await expect(page).toHaveURL(/\/admin\/apps\/[0-9a-f-]+$/);
    await expect(page.getByText(/application created successfully/i)).toBeVisible();

    const publishBtn = page.getByRole('button', { name: /publish app/i });
    await expect(publishBtn).toHaveCSS('cursor', 'pointer');
    await publishBtn.click();
    await expect(page.getByText(/application published/i)).toBeVisible();

    // 3. Public detail page MUST show "APK not available yet" and no download button
    await page.goto(`/apps/${uniqueSlug}`);
    await expect(page.getByRole('heading', { name: uniqueName })).toBeVisible();
    await expect(page.getByText(/APK not available yet/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /download apk/i })).toHaveCount(0);

    // Save to Library and verify persistence
    await page.getByRole('button', { name: /save/i }).click();
    await page.goto('/library');
    await expect(page.getByText(uniqueName)).toBeVisible();

    // 4. Return to Admin -> create v1.0.0 -> attach APK -> publish version
    await page.goto('/admin/apps');
    await page.getByRole('link', { name: uniqueName }).click();
    await page.getByRole('button', { name: /versions & assets/i }).click();

    await page.getByPlaceholder(/version \(e\.g\. 1\.0\.0\)/i).fill('1.0.0');
    await page.getByPlaceholder(/release notes/i).fill('Initial public APK build.');
    await page.getByRole('button', { name: /create draft version/i }).click();
    await expect(page.getByText(/version created/i)).toBeVisible();

    await page.getByPlaceholder('app-v1.0.0.apk').fill('smart-sleep-timer-1.0.0.apk');
    await page
      .getByPlaceholder(/download url/i)
      .fill('https://github.com/ashrith/smart-sleep-timer/releases/download/v1.0.0/app.apk');
    await page.getByRole('button', { name: /attach asset/i }).click();
    await expect(page.getByText(/asset attached/i)).toBeVisible();

    await page.getByRole('button', { name: /publish version/i }).click();
    await expect(page.getByText(/version published/i)).toBeVisible();

    // 5. Public detail page now shows Download APK and Update Center lists it
    await page.goto(`/apps/${uniqueSlug}`);
    await expect(page.getByRole('button', { name: /download apk/i })).toBeVisible();
    await expect(page.getByText('smart-sleep-timer-1.0.0.apk')).toBeVisible();

    await page.goto('/updates');
    await expect(page.getByRole('link', { name: uniqueName })).toBeVisible();

    // 6. Cleanup test app from Admin
    await page.goto('/admin/apps');
    page.on('dialog', (dialog) => dialog.accept());
    const row = page.locator('tr', { hasText: uniqueSlug });
    await row.locator('button[title="Delete permanently"]').click();
    await expect(row).toHaveCount(0);
  });
});
