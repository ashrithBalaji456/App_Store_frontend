# Ashrith_Store — Frontend Complete Simple-English Code Guide

This guide explains **every single file, library, React hook, TypeScript keyword, routing flow, visual diagram, and GitHub Webhook connection** inside `Frontend/` using **simple everyday English** — designed cleanly for reading right inside GitHub.

---

## 0. How the Whole Website Works (Simple Everyday English)

Think of **Ashrith_Store** like a **real modern shopping mall storefront**:

1. **HTML Shell (`index.html`) + CSS (`src/index.css`)** = The **building walls, glass windows, light/dark paint, and smooth cursor/hover effects**.
2. **React (`src/App.tsx`) + Router (`BrowserRouter`)** = The **mall map & hallways** switching smoothly between *Home* (`/`), *Explore* (`/explore`), *Categories* (`/categories`), *App Details* (`/apps/smart-sleep-timer`), *Updates* (`/updates`), *Library* (`/library`), and the private *Admin Dashboard* (`/admin/...`) without reloading the browser page.
3. **API Client (`src/api/client.ts`) + TanStack Query** = The **delivery runner**. Whenever you open a page, it walks to your Spring Boot Backend (`VITE_API_BASE_URL` on Render), fetches real app data, remembers ("caches") it for 30 seconds so navigating back feels instant, and automatically refreshes expired Admin login tokens behind the scenes!
4. **GitHub Hooks -> Live Frontend Updates:** You **never** edit React code when you publish `v1.0.3` on GitHub! Here is the full chain:

```mermaid
flowchart LR
    DEV["You push release v1.0.3 + APK on GitHub"] -->|GitHub Webhook POST /webhooks/github| BE["Render Backend verifies X-Hub-Signature-256"]
    BE -->|Saves version + assets| DB["Neon PostgreSQL"]
    USR["User opens Ashrith_Store on Vercel"] -->|GET /api/v1/public/updates & /apps/slug| BE
    BE -->|Returns new version, release notes, deployment status| FE["React Query updates Cards, Update Center & Markdown Notes"]
    USR -->|Clicks Download APK| STR["/file endpoint renames app-debug.apk -> app-slug-v1.0.3.apk & streams safely"]
```

### Why GitHub Hooks Matter on the Frontend (Simple Story)
* **Before GitHub Hooks:** Every time you uploaded a new APK to GitHub, you had to log into `/admin`, manually create the version, paste the `.apk` link, and click Publish.
* **With GitHub Hooks + `AdminAppEditorPage.tsx` (GitHub tab):** Once your GitHub repo has the webhook (`.../api/v1/integrations/webhooks/github`), publishing a new release on GitHub automatically notifies the Backend.
  * When `autoPublishReleases` is turned **ON**, the new version immediately shows up in the Frontend's **Updates (`/updates`)** page, **Featured Spotlight**, and **App Detail (`/apps/:slug`)** version history!
  * Inside **`AdminDeploymentsPage.tsx`**, the Frontend displays every incoming webhook delivery from `webhook_events` (`GITHUB`, `VERCEL`, `RENDER`, `NETLIFY`, `CUSTOM`) along with green/red signature validity status (`200` vs `401`).
  * Inside **`AppDetailPage.tsx`** & **`UpdateCenterPage.tsx`**, **`MarkdownContent.tsx`** turns GitHub release notes (full of `## headings`, `**bold**`, and `- bullet lists`) into clean formatted cards instead of showing raw `#` and `*` symbols!
  * When a user clicks **Download APK**, `publicApi.getDirectDownloadUrl()` hits the backend's **`/file`** streaming route and `format.ts`'s `getDisplayAssetFileName()` replaces ugly names like `app-debug.apk` with clean branded filenames like `daily-planner-remindme-v1.0.3.apk`.

---

## 1. End-to-End Frontend Flows (How Things Actually Happen)

### Flow 1 — First Page Load, Providers & Lazy Route Tree

```mermaid
flowchart TB
    HTML["index.html sets .dark class BEFORE React loads (no white flash!)"] --> MAIN["src/main.tsx mounts App + index.css (Tailwind v4)"]
    MAIN --> PROV["src/App.tsx wraps 5 Global Providers"]
    PROV --> QC["QueryClientProvider (30s smart API cache)"]
    QC --> TH["ThemeProvider + ToastProvider + AuthProvider + LibraryProvider"]
    TH --> ROUTER["BrowserRouter + React.lazy code splitting"]

    ROUTER --> PUB["StoreLayout (Navbar + Mobile Tabs + ConstellationBackground)"]
    PUB --> P1["/ -> HomePage (FeaturedSpotlight + Recommended)"]
    PUB --> P2["/explore -> ExplorePage (Debounced Search + GlassSelect)"]
    PUB --> P3["/categories -> CategoriesPage"]
    PUB --> P4["/apps/:slug -> AppDetailPage (Downloads, Markdown, Screenshots)"]
    PUB --> P5["/updates -> UpdateCenterPage (GitHub Releases + Live Deploys)"]
    PUB --> P6["/library -> LibraryPage (localStorage Bookmarks)"]

    ROUTER --> ALOG["/admin/login -> AdminLoginPage"]
    ROUTER --> ADM["AdminLayout (Auth Guard -> /admin/*)"]
    ADM --> A1["Dashboard, Apps, Editor (5 Tabs), Categories, Deployments & Hooks"]
```

### Flow 2 — Browsing, Debounced Search & Filter Sharing (`ExplorePage.tsx`)

```mermaid
sequenceDiagram
    participant User as "Visitor Typing 'sleep'"
    participant EP as "ExplorePage + useDebounce"
    participant URL as "useSearchParams (?q=sleep)"
    participant RQ as "TanStack useQuery"
    participant API as "Render Backend"

    User->>EP: Types s - l - e - e - p rapidly
    Note over EP: useDebounce waits 300ms after last keypress
    EP->>URL: Updates URL query params (?q=sleep&category=...)
    URL->>RQ: Triggers cache lookup for ['public','apps', params]
    alt Cached within 30s
        RQ-->>User: Instant render from memory!
    else Not cached
        RQ->>API: GET /api/v1/public/apps?q=sleep
        API-->>RQ: JSON PageResponse + AppCards
        RQ-->>User: Renders glass AppCards + pagination
    end
```

### Flow 3 — Admin Login & Automatic Silent Token Renewal (`client.ts` + `AuthContext.tsx`)

```mermaid
sequenceDiagram
    participant Admin as "Admin User"
    participant UI as "AdminAppEditorPage"
    participant Client as "src/api/client.ts"
    participant Lock as "Shared refreshPromise Lock"
    participant BE as "Backend Auth (/refresh)"

    Admin->>UI: Clicks Publish or Save Changes
    UI->>Client: apiRequest(url, { auth: true })
    Client->>BE: Request with 15-min Bearer accessToken
    alt Access Token Valid
        BE-->>UI: 200 OK JSON + Green Toast popup
    else 401 Expired (after 15 minutes)
        BE-->>Client: 401 Unauthorized
        Client->>Lock: Acquire refreshPromise (prevents multiple parallel refresh collisions!)
        Lock->>BE: POST /api/v1/auth/refresh (once)
        alt Refresh Valid
            BE-->>Lock: New accessToken + rotated refreshToken
            Lock->>Client: Save to localStorage & retry original request
            Client-->>UI: 200 OK (Admin never got kicked out!)
        else Refresh Invalid / Reused
            Lock-->>Client: clearStoredAuth() -> redirect /admin/login
        end
    end
```

### Flow 4 — Personal Library Bookmarks & Offline Honesty

```mermaid
flowchart TD
    L1["User clicks Save on AppDetailPage"] --> L2["LibraryContext saves { slug, notedVersion } to browser localStorage"]
    L2 --> L3["User opens /library"]
    L3 --> L4["LibraryPage posts batch list -> POST /api/v1/public/updates/check"]
    L4 -->|Backend Online| L5["Compares notedVersion vs Backend latestVersion -> shows Update Available badge!"]
    L4 -->|Backend Asleep / Offline| L6["StateViews shows real Alert + Retry button (NEVER fake placeholder apps!)"]
```

---

## 2. Complete `package.json` npm Libraries & Tools Encyclopedia

Think of **`package.json`** as the Frontend's version of `pom.xml` — it lists every JavaScript/CSS package `npm` downloads and bundles via **Vite**.

### 2.1 Runtime Dependencies (`dependencies` — shipped to users' browsers)
| Package | Version | Simple English Job |
| :--- | :--- | :--- |
| **`react`** | `^19.0.0` | Core UI engine building screens out of reusable building blocks (components) and managing state (`useState`, `useEffect`). |
| **`react-dom`** | `^19.0.0` | Connects React components to the real browser webpage DOM (`createRoot`). |
| **`react-router-dom`** | `^7.2.0` | Multi-page navigation without full browser reloads (`BrowserRouter`, `Routes`, `Route`, `Link`, `NavLink`, `Outlet`, `Navigate`, `useNavigate`, `useParams`, `useSearchParams`). |
| **`@tanstack/react-query`** | `^5.66.0` | Smart server-data manager: caches API responses, shows loading skeletons, avoids duplicate requests, and refreshes automatically when admin saves data (`QueryClient`, `useQuery`, `useMutation`, `useQueryClient`). |
| **`lucide-react`** | `^0.475.0` | Crisp lightweight SVG icons (`Download`, `Search`, `Sun`, `Moon`, `Star`, `Webhook`, `CheckCircle2`, etc.). |

### 2.2 Developer, Styling & Testing Tools (`devDependencies` — used to build & test)
| Package | Version | Simple English Job |
| :--- | :--- | :--- |
| **`vite`** | `^6.2.0` | Super-fast dev server (port `5173`, proxies `/api` -> `localhost:8080`) and production bundler that splits vendor chunks (`vendor-react`, `vendor-query`, `vendor-icons`). |
| **`@vitejs/plugin-react`** | `^4.3.4` | Teaches Vite how to compile JSX/TSX files and enable instant Hot Module Reloading. |
| **`typescript`** | `~5.7.2` | Checks types across every file before building (`tsc -b`), catching misspelled API fields before users ever see them! |
| **`tailwindcss` + `@tailwindcss/vite`** | `^4.0.8` | Utility-first styling (`rounded-2xl`, `backdrop-blur-xl`, responsive grids) integrated directly into Vite. |
| **`vitest` + `jsdom` + `@testing-library/react` + `@testing-library/jest-dom`** | `3.0.6` / `26.0` / `16.2` | Fast unit & component test runner simulating a fake browser DOM in Node.js (`AppStoreComponents.test.tsx`). |
| **`@playwright/test`** | `^1.50.1` | Opens real headless Chromium browsers (desktop & mobile) to test full end-to-end flows (`e2e/marketplace.spec.ts`). |
| **`@types/react` & `@types/react-dom`** | `^19.0.x` | TypeScript autocomplete definitions for React 19. |

### 2.3 Scripts in `package.json`
- `npm run dev` -> Starts Vite dev server at `http://localhost:5173` (forwards `/api` calls to `localhost:8080`).
- `npm run build` -> Runs TypeScript type-check (`tsc -b`) + Vite optimized bundle into `dist/`.
- `npm run test` -> Runs Vitest component unit tests (`src/test/AppStoreComponents.test.tsx`).
- `npm run test:e2e` -> Runs Playwright end-to-end browser tests (`e2e/marketplace.spec.ts`).

---

## 3. Simple Guide to Every TypeScript Keyword & React Hook Used

### 3.1 Every TypeScript / JavaScript Keyword in `Frontend/src`
*(Every single verified keyword found in our scan, explained in plain English!)*

| Keyword | Plain-English Meaning | Example in This Repo |
| :--- | :--- | :--- |
| `import` / `from` / `export` / `default` | Share code across files (`import { AppIcon } from './AppIcon'`, `export function AppCard`, `export default App`). | Used in every `.ts`/`.tsx` file |
| `const` / `let` / `var` | Variables: `const` cannot be reassigned (safe default), `let` can be reassigned (`let i`), `var` (only inside `index.html` early inline script for broad compatibility). | `const [search, setSearch] = useState('')` |
| `function` | Declares a reusable action or React UI component. | `export function StoreLayout() { ... }` |
| `return` | Hands back JSX UI HTML or a computed value and exits the function. | `return <AppCard app={app} />;` |
| `type` / `interface` / `Record` / `unknown` / `never` / `void` / `undefined` | TypeScript blueprints: `interface` & `type` describe shapes (`PublicApplicationDetail`), `Record<K, V>` maps keys to values, `unknown` forces safe checking before using, `void` returns nothing, `undefined` = not provided. | `src/types/api.ts`, `AppIcon.tsx`, `client.ts` |
| `as` / `keyof` / `typeof` | `as` narrows a type safely (`JSON.parse(raw) as StoredAuth`); `typeof` checks runtime type (`typeof bytes === 'number'`); `keyof` extracts property names. | `src/api/client.ts`, `ExplorePage.tsx` |
| `async` / `await` | Waits cleanly for network requests without freezing the screen (`const data = await res.json()`). | `src/api/client.ts`, `AuthContext.tsx` |
| `try` / `catch` / `finally` / `throw` | Safely tries code that might fail (`fetch`, `JSON.parse`), catches errors gracefully, runs cleanup (`finally`), or throws `ApiClientError`. | `src/api/client.ts`, `format.ts` |
| `if` / `else` / `switch` / `case` | Decision branches (`switch (platform)` -> `'Android'`, `'Windows'`, etc.). | `src/utils/format.ts` |
| `for` / `while` / `break` / `continue` / `in` / `of` | Loops over lines of Markdown text or array items (`MarkdownContent.tsx`). | `MarkdownContent.tsx` (`while`, `continue`, `break`) |
| `class` / `extends` / `implements` / `new` / `this` / `public` / `protected` / `instanceof` | Object blueprint features: `class ApiClientError extends Error` creates rich API errors checked via `err instanceof ApiClientError` (`implements` binds a class contract). | `src/api/client.ts` |
| `true` / `false` / `null` | Yes/no booleans and explicit empty value (`null`). | Used everywhere |

### 3.2 Every React & Custom Hook in `Frontend/src` (All 18!)

| Hook | Plain-English Meaning | Where Used |
| :--- | :--- | :--- |
| `useState` | Gives a component memory (e.g. search box text, modal open/closed, toast list). | `AdminAppEditorPage`, `AppDetailPage`, `GlassSelect`, etc. |
| `useEffect` | Runs side effects *after* screen paints (start timer, listen for Escape key, sync document `<title>`, clear expired auth). | `ConstellationBackground`, `SeoHead`, `AuthContext`, `ThemeContext` |
| `useRef` | Holds a sticky box across renders without triggering a re-draw (HTML `<canvas>` element, dropdown container DOM, swipe start X). | `ConstellationBackground`, `FeaturedSpotlight`, `GlassSelect` |
| `useMemo` | Remembers an expensive calculation unless its inputs change (filtering versions, computing update map). | `AppDetailPage`, `LibraryPage`, `UpdateCenterPage` |
| `useCallback` | Keeps a function identity stable so effects/timers don't reset every render (`goNext`, `toast.success`, `logout`). | `FeaturedSpotlight`, `ScreenshotGallery`, `AuthContext`, `ToastContext` |
| `useContext` | Reads shared global store data without passing props down 10 components. | Custom context hooks below |
| `useId` | Generates a unique accessibility HTML ID so screen readers link `<button>` and dropdown `listbox`. | `GlassSelect.tsx` |
| `useQuery` *(TanStack)* | Fetches data from Backend, caches it, tracks `isLoading` / `isError` / `data`. | `HomePage`, `ExplorePage`, `AppDetailPage`, `AdminDashboardPage`, etc. |
| `useMutation` + `useQueryClient` *(TanStack)* | Sends `POST`/`PUT`/`DELETE` updates to Backend and runs `queryClient.invalidateQueries()` so pages refresh live! | `AdminAppsPage`, `AdminAppEditorPage`, `AdminCategoriesPage` |
| `useNavigate` / `useParams` / `useSearchParams` *(Router)* | `useNavigate` moves user programmatically; `useParams` reads `:slug` or `:id` from URL; `useSearchParams` reads/writes `?q=...&category=...`. | `AppCard`, `AppDetailPage`, `ExplorePage`, `StoreLayout` |
| `useAuth` / `useTheme` / `useToast` / `useLibrary` / `useDebounce` | Your app's 5 custom helper hooks wrapping global login, dark/light theme, pop-up toast banners, `localStorage` library bookmarks, and 300ms search delay. | Across store & admin pages |

---
---

## 4. Architecture Layers & Config Overview

```mermaid
flowchart TB
    L1["Layer 1: Entry & Shell (index.html, vercel.json, main.tsx, App.tsx, index.css)"]
    L2["Layer 2: Visual UI Components (ConstellationBackground, StoreLayout, FeaturedSpotlight, GlassSelect, MarkdownContent, AppCard)"]
    L3["Layer 3: 12 Lazy Pages (Home, Explore, Categories, AppDetail, Updates, Library + 6 Admin Pages)"]
    L4["Layer 4: Shared Memory (AuthContext, LibraryContext, ToastContext, ThemeContext, TanStack Query)"]
    L5["Layer 5: API Courier & Formatters (client.ts 401 refresh lock, publicApi.ts, adminApi.ts, types/api.ts, format.ts)"]
    L6["Layer 6: Render Java Backend + Neon PostgreSQL + GitHub Webhooks"]
    L1 --> L2 --> L3 --> L4 --> L5 --> L6
```

### Config & Root Files Explained

- **`index.html` (41 lines):** Loads Google Fonts (`Plus Jakarta Sans`, `Instrument Serif`, `JetBrains Mono`), sets SEO/Open Graph meta tags, runs the pre-render dark-mode check (`localStorage`), and boots `/src/main.tsx`.
- **`vercel.json` (5 lines):** Tells Vercel's web server *"If anyone visits `/explore`, `/apps/smart-sleep-timer`, or `/admin`, serve `/index.html` instead of returning a 404"* so React Router handles the URL cleanly.
- **`vite.config.ts` (37 lines):** Configures Vite React + Tailwind v4 plugins, proxies `/api` and `/actuator` calls to `http://localhost:8080` during local dev, splits output into 3 cacheable chunks (`vendor-react`, `vendor-query`, `vendor-icons`), and sets Vitest to use `jsdom`.
- **`nginx.conf` & `Dockerfile`:** Production container setup using multi-stage Vite build -> lightweight Nginx web server with React Router fallback.

---

## 5. File-by-File, Line-by-Line Code Walkthrough (All 40 `src/` Files + E2E)

### 5.1 Entry, Routing, Styles & Types

1. **`src/vite-env.d.ts` (1 line):** Loads Vite's TypeScript definitions so `import.meta.env.VITE_API_BASE_URL` passes type-checking.
2. **`src/main.tsx` (10 lines):** Imports `./index.css` and calls `createRoot(...).render(<StrictMode><App /></StrictMode>)` to start React inside `#root`.
3. **`src/index.css` (272 lines):**
   - `@import "tailwindcss";` + `@custom-variant dark (&:where(.dark, .dark *));`: Sets up Tailwind CSS v4 with class-based light/dark theming.
   - CSS variables (`--bg`, `--surface`, `--border`, `--text-muted`) for your liquid glassmorphic design, global `cursor: pointer` on clickable buttons/links (`@layer base`), reduced-motion rules (`@media (prefers-reduced-motion: reduce)`), and `@keyframes toast-in` animation.
4. **`src/App.tsx` (88 lines):**
   - Lazy-loads all **12 page components** (`React.lazy`) so visitors only download the code for the page they open.
   - Configures `QueryClient` (`staleTime: 30_000`, `retry: 1`, `refetchOnWindowFocus: false`).
   - Wraps providers cleanly (`QueryClientProvider` -> `ThemeProvider` -> `ToastProvider` -> `AuthProvider` -> `LibraryProvider` -> `BrowserRouter`).
   - Maps Public routes under `<StoreLayout />`, `/admin/login` standalone, and `/admin/*` protected routes under `<AdminLayout />`, plus `*` catch-all redirect to `/`.
5. **`src/types/api.ts` (479 lines):** The TypeScript dictionary matching **100%** of the backend's JSON payloads (`Platform`, `ApplicationType`, `ApplicationStatus`, `VersionStatus`, `DeploymentStatus`, `GitHubSyncStatus`, `PublicApplicationSummary`, `PublicApplicationDetail`, `AdminApplicationResponse`, `VersionResponse`, `AssetResponse`, `GitHubRepositoryResponse`, `WebhookEventSummary`, `AppUpdateInfoResponse`, etc.). Zero guesswork — if the backend DTO changes, TypeScript flags it immediately.

---

### 5.2 API Communication & Formatting Helpers (`src/api/`, `src/hooks/`, `src/utils/`)

6. **`src/api/client.ts` (175 lines):**
   - Reads `VITE_API_BASE_URL` (L3–4).
   - `getStoredAuth`, `setStoredAuth`, `clearStoredAuth` (L15–38): Safely reads/writes admin `{ accessToken, refreshToken }` in `localStorage`.
   - `class ApiClientError` (L40–52): Carries HTTP status, backend `code`, human `message`, and `fieldErrors[]`.
   - `refreshAccessToken` (L61–91): Uses a shared `refreshPromise` lock so simultaneous `401` responses trigger **only one** `/api/v1/auth/refresh` call (avoiding false token-reuse revocation!).
   - `apiRequest<T>` (L101–175): Attaches `Authorization: Bearer ...` when `auth: true`, sends JSON, retries once if refreshed after `401`, and cleanly parses `ApiErrorResponse` errors.
7. **`src/api/publicApi.ts` (121 lines):**
   - `getAnonymousSessionId()` (L32–43): Creates one anonymous random UUID in `localStorage` (`crypto.randomUUID()`) for privacy-safe download stats.
   - Wraps every public backend route (`getPlatformInfo`, `getCategories`, `getFeaturedApps`, `listApps`, `getAppBySlug`, `getScreenshots`, `getVersions`, `getLatestVersion`, `getAssets`, `getLatestDeployment`, `listAllUpdates`, `checkAppUpdate`, `checkBatchUpdates`, `recordDownload`, `getDirectDownloadUrl` pointing to `/file?session=...`).
8. **`src/api/adminApi.ts` (248 lines):**
   - Typed wrappers (`auth: true`) for Admin login/logout/profile, dashboard & download stats, app CRUD/publish/unpublish/archive/featured/screenshots, version create/update/publish/rollback/delete, asset create/delete, GitHub connect/sync/commits/releases/disconnect, manual deployments, and `listWebhookEvents` (displays incoming GitHub/Vercel/Render webhook logs!).
9. **`src/hooks/useDebounce.ts` (12 lines):** Delays updating `debounced` state by `300ms` so fast typing inside search bars doesn't spam the backend on every keystroke.
10. **`src/utils/format.ts` (125 lines):**
    - `formatPlatformLabel` & `formatAppTypeLabel`: Converts `ANDROID_APPLICATION` -> `"Android application"`.
    - `formatFileSize`: Turns raw bytes (`5242880`) into `"5.0 MB"`.
    - `formatDate` / `formatDateTime`: Uses browser `Intl.DateTimeFormat`.
    - `getAppAvailabilityLabel`: Honest status text (`"Download + Web App"`, `"Download available"`, `"Web App"`, `"APK not available yet"` — never fakes a download!).
    - `getDisplayAssetFileName`: Mirrors backend naming rule — replaces generic `app-debug.apk` with `<appSlug>-v<version>.apk` so the UI badge matches the streamed filename!

---

### 5.3 Global React Contexts (`src/context/`)

11. **`src/context/ThemeContext.tsx` (60 lines):** Stores `'light' | 'dark'` in `localStorage` (`ashrith_store_theme`), toggles `.dark` class on `<html>`, and exposes `useTheme()`.
12. **`src/context/ToastContext.tsx` (111 lines):** Shows floating liquid-glass success/error/info notifications (`toast.success(...)`, `toast.error(...)`) whenever you create, update, publish, delete, save to library, or copy checksums — auto-dismissing cleanly.
13. **`src/context/AuthContext.tsx` (98 lines):** Verifies existing stored tokens on load (`adminApi.me()`), syncs silent `401` forced logout via `registerUnauthorizedHandler`, exposes `login`, `logout`, `admin`, `isAuthenticated`, `isLoading`.
14. **`src/context/LibraryContext.tsx` (106 lines):** Personal *Library / My Apps* bookmarking stored privately in browser `localStorage` (`ashrith_store_library_v1`), saving `notedVersion` so Library can compare against latest live releases (`updateNotedVersion`).

---

### 5.4 Reusable UI Components (`src/components/` — 12 files)

15. **`src/components/ConstellationBackground.tsx` (270 lines):** Your interactive `<canvas>` particle constellation! Draws subtle floating sparkling nodes (`min 40, max 115`), connects close nodes with web threads, and attracts bright interactive threads directly to your mouse cursor or touch finger (honoring `prefers-reduced-motion`).
16. **`src/components/StoreLayout.tsx` (230 lines):** Desktop glassmorphic top navbar (*Ashrith_Store* logo, Home, Explore, Categories, Updates, Search bar, Theme toggle, discreet Admin shield link) + Mobile compact top bar & sticky 4-tab bottom bar (*Home, Explore, Updates, Library*), wrapping `<Outlet />` above footer.
17. **`src/components/AdminLayout.tsx` (135 lines):** Auth guard (`if (!isAuthenticated) return <Navigate to="/admin/login" />`) + Admin sidebar/nav (*Dashboard, Applications, Categories, Deployments & Hooks*) + Logout button.
18. **`src/components/FeaturedSpotlight.tsx` (347 lines):** Smooth auto-scrolling (every `5000ms`, pauses on hover, supports mobile touch swipe!) hero showcase displaying featured apps' real icons, summary, platforms, live indicators, and progress dot pills at the top header.
19. **`src/components/AppCard.tsx` (100 lines):** Full-card clickable (`cursor-pointer`, navigates on click anywhere except nested stop-propagation links) liquid glass card showing `AppIcon`, title, category, availability badge, platform chips, and live version/web indicator.
20. **`src/components/AppIcon.tsx` (64 lines):** Renders the app's real icon (`onError` safely falls back to clean 2-letter monogram gradient tile instead of a broken image icon!).
21. **`src/components/PlatformBadges.tsx` (50 lines):** Maps `Platform` enum values to crisp Lucide icons (`Smartphone`, `Monitor`, `Globe`, `Terminal`, `Layers`) with `+N` overflow badge.
22. **`src/components/GlassSelect.tsx` (169 lines):** Accessible custom rounded glass dropdown (`role="listbox"`, `aria-expanded`, outside-click close, Escape, ArrowUp/ArrowDown keyboard control, curved edges!).
23. **`src/components/MarkdownContent.tsx` (248 lines):** Clean zero-dependency Markdown renderer written specifically so GitHub release notes (`## Headings`, `**Bold**`, `*Italic*`, `` `code` ``, `[Links](https://...)`, `- bullets`, `1. numbered lists`) render as crisp styled typography instead of raw `#` or `*` characters!
24. **`src/components/ScreenshotGallery.tsx` (140 lines):** Responsive horizontal gallery with portrait-friendly phone frames (`max-h-[420px]`), plus click-to-expand fullscreen lightbox supporting Left/Right arrows & Escape key.
25. **`src/components/SeoHead.tsx` (61 lines):** Dynamically updates `<title>`, `<meta name="description">`, Open Graph `og:title`/`og:description`/`og:image`, canonical `<link>`, and structured JSON-LD `<script id="ashrith-store-jsonld">` per app page.
26. **`src/components/StateViews.tsx` (78 lines):** Consistent `LoadingSkeletonGrid`, accessible `ErrorState` (`role="alert"` + Retry button — never hides failures with fake data!), and `EmptyState`.

---

### 5.5 Public Storefront Pages (`src/pages/` — 6 files)

27. **`src/pages/HomePage.tsx` (95 lines):** Clean minimal storefront home displaying `<FeaturedSpotlight />` for featured apps and the responsive **Recommended Applications** grid (with direct `"Browse all apps"` link cleanly routing to Explore).
28. **`src/pages/ExplorePage.tsx` (310 lines):** Complete search & discovery page synced with URL params (`?q=`, `?category=`, `?platform=`, `?type=`, `?sort=`, `?page=`), debounced search, category quick-pills, `<GlassSelect>` dropdown filters (including Popularity sort unlocked only when real downloads exist), and Previous/Next pagination.
29. **`src/pages/CategoriesPage.tsx` (81 lines):** Displays backend-driven categories (`publicApi.getCategories()`) with live published app counts linking cleanly into `/explore?category=<slug>`.
30. **`src/pages/AppDetailPage.tsx` (672 lines):** Every app's full page (`/apps/:slug`):
    - Hero card with icon, title, platform badges, Library Save toggle, **Open Website** button, or **Download APK / Installer** button (triggers branded `/file` download stream!).
    - Honest availability note if Android APK isn't uploaded yet (`"APK not available yet"`).
    - Collapsible **Android Sideload Guide** explaining *"Install unknown apps"* outside Google Play + optional SHA-256 copy button.
    - `<ScreenshotGallery />`, `<MarkdownContent />` about section, Latest & expandable Previous Version history + assets, Production web deployment box, and Category-matched Related Applications.
31. **`src/pages/UpdateCenterPage.tsx` (206 lines):** Unified *Updates* hub showing real published releases (`v1.0.3`, release date, formatted release notes) and live production web deployments, filterable by `All`, `Android`, `Web`, `Desktop`.
32. **`src/pages/LibraryPage.tsx` (189 lines):** Reads locally saved apps from `LibraryContext`, posts `batchCheck` to `/api/v1/public/updates/check`, highlights `"Update available"` when newer versions exist, clearly notes local-bookmark storage vs device detection, and lets users acknowledge or remove apps.

---

### 5.6 Admin Console Pages (`src/pages/admin/` — 6 files)

33. **`src/pages/admin/AdminLoginPage.tsx` (130 lines):** Email + password login form using `useAuth().login()`, error banner on invalid credentials, toast feedback, and instant redirect to `/admin`.
34. **`src/pages/admin/AdminDashboardPage.tsx` (245 lines):** Live stats cards (*Published Apps, Drafts, Total Downloads, Successful Deploys*), apps with unreleased GitHub/version updates waiting for review, recent deployments list, and recent privacy-safe download events.
35. **`src/pages/admin/AdminAppsPage.tsx` (269 lines):** Searchable & status-filterable admin catalog table with one-click Publish, Archive, Featured Star toggle, Website preview link, Edit, and two-step confirm Delete with instant toast notifications.
36. **`src/pages/admin/AdminAppEditorPage.tsx` (1,324 lines):** The all-in-one App Management Studio featuring **5 tabs**:
    - *Details tab:* Edit name, slug, short & detailed Markdown descriptions, icon URL, category, type, platforms, tags, website URL, featured ordering, and Publish/Unpublish/Archive lifecycle buttons.
    - *Screenshots tab:* Add/preview/delete ordered screenshots per platform.
    - *Versions & Assets tab:* Create new versions, attach downloadable APK/AAB/EXE/MSI/ZIP links with platform + SHA-256 + storage provider (`GITHUB_RELEASE`, etc.), publish versions, rollback (republish or clone), and view app download stats.
    - *GitHub tab:* Connect repo URL, toggle `autoSyncEnabled` & `autoPublishReleases`, trigger manual **Sync Now** (`POST /github/sync`), and view latest synced commits & releases (powered by GitHub Webhooks + API!).
    - *Deployments tab:* Manually record a Vercel/Render/Netlify/Custom deployment status and inspect per-app deployment history.
37. **`src/pages/admin/AdminCategoriesPage.tsx` (238 lines):** Create, edit, reorder, and delete storefront categories cleanly.
38. **`src/pages/admin/AdminDeploymentsPage.tsx` (157 lines):** Full cross-app deployment history AND **Webhook Event Log** table displaying `GITHUB`, `VERCEL`, `RENDER`, `NETLIFY` deliveries, event type (`ping`, `release`, `push`), signature verification badge, and error messages if any hook ever failed (`401`).

---

### 5.7 Automated Tests (`src/test/` & `e2e/` — 3 files)

39. **`src/test/setup.ts` (1 line):** Loads `@testing-library/jest-dom/vitest` assertions (`toBeInTheDocument`, etc.).
40. **`src/test/AppStoreComponents.test.tsx` (280 lines):** Vitest + React Testing Library unit tests verifying `AppCard`, `"APK not available yet"` honesty, `LibraryProvider` bookmarking & updates, `ErrorState` retry callback, `GlassSelect` keyboard navigation, `FeaturedSpotlight` auto-advance & links, `MarkdownContent` headings/bold/code/lists, and `getDisplayAssetFileName` APK renaming!
41. **`e2e/marketplace.spec.ts` (107 lines):** End-to-end Playwright browser suite verifying offline error state without fake apps, mobile & desktop zero horizontal overflow, full Admin login -> create app -> publish -> `"APK not available yet"` -> add `1.0.0` APK -> download button appearing!
