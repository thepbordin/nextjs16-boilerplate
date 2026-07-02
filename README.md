# Next Elite Boilerplate

Frontend-first Next.js boilerplate for building SaaS-style applications that
consume an existing API instead of owning a local database. This fork is based
on [Next-Elite](https://github.com/salmanshahriar/Next-Elite) and keeps the
starter focused on production defaults: App Router, TypeScript, BetterAuth,
permission-based RBAC, next-intl, reusable UI primitives, testing, and
container deployment.

## Stack

- Next.js 16 App Router with React 19 and TypeScript 6.
- Node.js 22.12+ and npm.
- Tailwind CSS 4, Radix UI, CVA, shadcn-style components, and lucide icons.
- BetterAuth for email/password auth and optional Google OAuth.
- Permission-based RBAC for `user` and `admin` dashboard access.
- next-intl with cookie-based locale selection and six bundled locales.
- TanStack Query plus a small `ofetch` API client for browser-side data.
- T3 Env and Zod for runtime environment validation.
- Sentry instrumentation, Pino logging, optional Upstash rate limiting.
- Biome, TypeScript, Knip, Vitest, React Testing Library, and Playwright.
- Docker standalone output for self-hosted deployment.

## Requirements

- Node.js `>=22.12.0`
- npm 11 recommended, matching the GitHub Actions setup
- Docker, only if you want container deployment

## Quick Start

```bash
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The app ships with demo mode enabled in `.env.example`. When
`NEXT_PUBLIC_DEMO_MODE=true`, the login page exposes demo accounts:

| Role | Email | Password |
| --- | --- | --- |
| User | `user@test.com` | `12345678` |
| Admin | `admin@test.com` | `12345678` |

Disable demo mode before production by setting `NEXT_PUBLIC_DEMO_MODE=false`
and removing or replacing the demo auth module if it is no longer needed.

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production server after build |
| `npm run analyze` | Build with bundle analyzer enabled |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm run lint` | Run Biome checks |
| `npm run lint:fix` | Run Biome auto-fixes |
| `npm run knip` | Detect unused files, exports, and dependencies |
| `npm run test` | Run Vitest |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run e2e` | Run Playwright tests |
| `npm run e2e:ui` | Open Playwright UI mode |
| `npm run e2e:webkit` | Run only the WebKit Playwright project |
| `npm run check` | Run typecheck, lint, knip, and unit tests |

## Project Structure

```text
.
|-- src/
|   |-- app/                 Next.js App Router routes and layouts
|   |   |-- (auth)/          Login, register, password reset routes
|   |   |-- (public)/        Public home/about/UI showcase pages
|   |   |-- (protected)/     Authenticated dashboard area
|   |   `-- api/             Route handlers for auth and health checks
|   |-- components/
|   |   |-- shared/          Product-level shared components
|   |   |-- icons/           Local icon components
|   |   `-- ui/              Reusable shadcn-style UI primitives
|   |-- features/            Vertical feature modules
|   |   |-- auth/            BetterAuth, demo accounts, RBAC, schemas
|   |   |-- i18n/            next-intl request and routing helpers
|   |   |-- navigation/      Sidebar, header, topbar, loader
|   |   |-- site/            SEO, metadata, locale, and brand config
|   |   |-- theme/           Theme provider and toggle
|   |   `-- users/           Example API-backed feature
|   |-- hooks/               Cross-feature React hooks
|   |-- libs/                Env, API client, logger, rate limit, utilities
|   `-- schemas/             Shared Zod schemas
|-- messages/                Locale JSON files
|-- tests/                   Vitest integration/unit tests
|-- e2e/                     Playwright tests and config
|-- config/                  Vitest config and setup
|-- public/                  Static assets served from the site root
|-- Dockerfile               Standalone Next.js container build
|-- docker-compose.yml       Local container runner
|-- next.config.mjs          Next.js, bundle analyzer, next-intl config
`-- package.json             Scripts and dependency manifest
```

Next.js serves static assets from `public/`, and this project uses `src/app`
for App Router routes, layouts, metadata, route handlers, sitemap, robots, and
manifest generation.

## Architecture

The boilerplate is intentionally API-first. It renders pages with the Next.js
App Router, uses server-side auth checks for protected areas, and fetches live
application data from API endpoints or an external backend.

```mermaid
flowchart LR
  Browser[Browser] --> App[Next.js App Router]
  App --> Guard[requireUser / requirePermission]
  Guard --> Auth[BetterAuth]
  App --> HTML[Server-rendered HTML]
  Browser --> Query[TanStack Query]
  Query --> Client[apiFetch / ofetch]
  Client --> API[Internal route handlers or external API]
```

Important files:

- `src/app/layout.tsx` wires metadata, locale messages, theme, auth state, and
  analytics.
- `src/app/(protected)/layout.tsx` requires a user and selects the admin or user
  parallel route slot based on permissions.
- `src/features/auth/rbac/*` defines roles, permissions, and route guards.
- `src/libs/api-client.ts` wraps `ofetch` and optionally validates responses
  with Zod schemas.
- `src/features/site/site.config.json` is the main brand, SEO, locale, social,
  image, and manifest configuration source.

## Configuration

Start from `.env.example`:

```bash
cp .env.example .env
```

Key variables:

- `BETTER_AUTH_URL`: local or deployed base URL for auth callbacks.
- `BETTER_AUTH_SECRET`: required 32+ character secret for secure sessions.
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`: optional Google OAuth provider.
- `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED`: toggles the Google login button.
- `AUTH_ADMIN_EMAILS`: comma-separated emails that receive the `admin` role.
- `NEXT_PUBLIC_DEMO_MODE`: enables the bundled demo credential panel.
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`: optional rate limiting.
- `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN`: optional server/client error tracking.

Environment parsing lives in `src/libs/env.ts`. CI and build-only environments
can set `SKIP_ENV_VALIDATION=true` when real runtime secrets are unavailable.

Update `src/features/site/site.config.json` when rebranding the starter. The
root layout, sitemap, robots, OpenGraph/Twitter metadata, JSON-LD, and manifest
derive from this file.

## Authentication and RBAC

BetterAuth is configured in `src/features/auth/lib/auth.ts` and exposed through
`src/app/api/auth/[...all]/route.ts`.

The default roles are:

- `user`: can view the user dashboard.
- `admin`: can view the user dashboard and admin dashboard.

Admin assignment comes from `AUTH_ADMIN_EMAILS` and the demo account mapping
when demo mode is enabled. Server components should use
`requireUser()` or `requirePermission()` from `src/features/auth/rbac/require.ts`
before rendering protected content.

## Internationalization

Translations live in `messages/*.json`. Supported locales are configured in
`src/features/site/site.config.json` and routed by `src/features/i18n/routing.ts`.
Locale selection is cookie-based through `NEXT_LOCALE`, so public URLs do not
need locale prefixes.

To add a locale:

1. Add the locale to `languages.supported` and `languages.locales`.
2. Create `messages/<locale>.json` with the same keys as `messages/en.json`.
3. Verify with `npm run typecheck` and `npm run test`.

## UI and Styling

Reusable UI primitives live in `src/components/ui`. The shadcn configuration in
`components.json` uses:

- `src/app/globals.css` for Tailwind CSS 4 styles.
- `@/components`, `@/components/ui`, `@/libs`, and `@/hooks` aliases.
- lucide as the icon library.

Prefer existing UI primitives before adding new component patterns.

## Testing and Quality

Use the narrowest meaningful check while developing, then run the full gate
before a release or PR:

```bash
npm run typecheck
npm run lint
npm run test
npm run check
```

Playwright tests live in `e2e/`. The CI workflow installs browsers and runs
`npm run e2e` separately from the main check workflow.

## Docker

The project uses `output: 'standalone'` in `next.config.mjs`, and the Dockerfile
copies `.next/standalone`, `.next/static`, and `public/` into a small runner
image.

```bash
cp .env.example .env
docker build -t next-elite .
docker run --rm --env-file .env -p 3000:3000 next-elite
```

Or run:

```bash
docker compose up --build
```

The container health check pings `/api/health`.

## Deployment Notes

For Vercel, configure the variables from `.env.example` in the project settings.
For Docker or self-hosting, make sure `BETTER_AUTH_URL`,
`BETTER_AUTH_SECRET`, and any OAuth callback URLs match the public deployment
origin.

The production server expects the standard Next.js scripts:

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start"
}
```

## Upstream

This repository is a fork/customization of
[salmanshahriar/Next-Elite](https://github.com/salmanshahriar/Next-Elite).
Keep upstream references only where they are useful to identify provenance;
project-specific branding, URLs, secrets, metadata, and demo behavior should be
owned by this fork before production use.
