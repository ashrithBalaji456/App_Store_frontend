# Ashrith_Store — Personal Application Marketplace Frontend

Modern, responsive React + TypeScript + Vite + Tailwind CSS storefront and administrator console integrated with the Ashrith_Store Spring Boot backend.

## Features
- **Public Storefront**:
  - Featured application spotlight, recommended apps grid, recently updated feed, and category explorer (`/`).
  - URL-synced Explore page with debounced search, category/platform/type filters, and sorting (`/explore`).
  - Dedicated application detail pages (`/apps/:slug`) with lazy-loaded screenshot lightbox, release history, SHA-256 checksums, download tracking, Android sideload guide, honest availability states (e.g., `"APK not available yet"`), and live web deployment status.
  - Update Center (`/updates`) with platform filters showing only published releases and confirmed live production deployments.
  - Browser-persisted Library (`/library`) using `localStorage` + batch update checking against the backend.
- **Admin Console (`/admin`)**:
  - JWT + rotating refresh token authentication (`/admin/login`).
  - Application CRUD, publishing/unpublishing/archiving, featured ordering, screenshot management, version creation/publishing/rollback, asset attachments, GitHub repository connection & manual sync, deployment tracking, webhook logs, and download analytics.
- **Accessibility, Performance & SEO**:
  - Light theme default with persistent dark mode, keyboard navigation, reduced-motion support, code-split routes, dynamic `<title>`/Open Graph/canonical/JSON-LD metadata, `robots.txt`, and backend XML sitemap integration.

## Local Development

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies and start the Vite dev server:
   ```bash
   npm install
   npm run dev
   ```
3. Run unit tests:
   ```bash
   npm test
   ```
4. Build production bundle:
   ```bash
   npm run build
   ```
5. Run Playwright E2E tests (requires backend & frontend running or Vite dev server):
   ```bash
   npx playwright install chromium
   npm run test:e2e
   ```

## Deploying to Vercel
1. Set **Root Directory** to `Frontend`.
2. Configure environment variables:
   - `VITE_API_BASE_URL=https://<your-render-backend>.onrender.com`
   - `VITE_APP_NAME=Ashrith_Store`
   - `VITE_SITE_URL=https://<your-vercel-domain>`
3. Add the Vercel domain to `CORS_ALLOWED_ORIGINS` on the backend. `vercel.json` handles SPA client-side routing rewrites automatically.
