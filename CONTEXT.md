# Project Context

## What This Repository Is

This repository is a customized Next.js boilerplate forked from Next-Elite. It
is designed as a production-ready frontend foundation for SaaS-style products
that already have, or will later connect to, an API backend.

The architectural bias is:

- Use Next.js for routing, rendering, metadata, auth surfaces, and API route
  handlers that belong at the frontend edge.
- Keep domain data behind internal route handlers or external APIs.
- Avoid coupling the starter to a local database by default.

## Current Foundation

Runtime and framework:

- Next.js `16.2.6`
- React `19.2.6`
- TypeScript `6.0.3`
- Node.js `>=22.12.0`
- npm package management

Core product capabilities:

- Public marketing pages under `src/app/(public)`.
- Auth pages under `src/app/(auth)`.
- Protected dashboard routes under `src/app/(protected)`.
- BetterAuth email/password login and optional Google OAuth.
- Role-based access for `user` and `admin`.
- Parallel dashboard slots for user/admin protected views.
- next-intl with cookie-based locale selection.
- shadcn-style UI primitives and Tailwind CSS 4.
- TanStack Query and `ofetch` for browser-side API data.
- T3 Env validation for server/client environment variables.
- Sentry instrumentation, Vercel Analytics, Pino logging, and optional Upstash
  rate limiting.
- Vitest and Playwright test coverage.
- Standalone Docker output.

## Route Model

The app uses the Next.js App Router from `src/app`.

```text
src/app/
|-- (public)/        Public routes: home, about, UI showcase
|-- (auth)/          Login, register, password reset
|-- (protected)/     Authenticated dashboard shell
|   |-- @admin/      Admin dashboard parallel slot
|   |-- @user/       User dashboard parallel slot
|   `-- layout.tsx   Requires a user and selects the visible slot
|-- api/
|   |-- auth/        BetterAuth route handler
|   `-- health/      Health check endpoint
|-- layout.tsx       Root metadata, providers, i18n, auth bootstrap
|-- providers.tsx    Client providers
|-- sitemap.ts       Dynamic sitemap
|-- robots.ts        robots.txt
`-- manifest.ts      Web app manifest
```

Next.js route groups are used to separate public, auth, and protected sections
without forcing those group names into URLs.

## Request and Auth Flow

```mermaid
flowchart TB
  Request[HTTP request] --> Root[src/app/layout.tsx]
  Root --> Locale[next-intl locale and messages]
  Root --> CurrentUser[getCurrentUser]
  Root --> Providers[Client providers]

  Providers --> Public[(public routes)]
  Providers --> Auth[(auth routes)]
  Providers --> Protected[(protected routes)]

  Protected --> RequireUser[requireUser]
  RequireUser --> Permissions[hasPermission]
  Permissions --> UserSlot[@user slot]
  Permissions --> AdminSlot[@admin slot]
```

Important behavior:

- `src/app/layout.tsx` loads locale, messages, current auth state, metadata,
  theme, and structured data.
- `src/app/(protected)/layout.tsx` calls `requireUser()` before rendering
  dashboard content.
- The protected layout selects the admin slot first when the user has
  `dashboard.view:admin`, then the user slot when they have
  `dashboard.view:user`.
- Unauthorized users are redirected to `/login` or `/unauthorized` by helpers in
  `src/features/auth/rbac/require.ts`.

## Feature Layout

Feature modules live under `src/features`.

```text
src/features/
|-- auth/          BetterAuth client/server helpers, RBAC, demo accounts, forms
|-- i18n/          next-intl request config, routing, locale actions
|-- navigation/    Sidebar, topbar, mobile/header navigation
|-- site/          Brand, SEO, locale, sitemap, manifest, GitHub metadata
|-- theme/         Theme provider and toggle
`-- users/         Example API-backed feature with schemas and hooks
```

Use the feature folder when code belongs to one vertical concern. Use `src/libs`
only for cross-cutting infrastructure and `src/components/ui` only for reusable
primitive UI.

## Configuration Map

- `package.json`: scripts, dependencies, lint-staged, Prettier, commitlint.
- `next.config.mjs`: standalone output, next-intl plugin, bundle analyzer,
  strict mode, image behavior.
- `components.json`: shadcn-style aliases and UI defaults.
- `biome.json`: formatting and linting policy.
- `tsconfig.json`: strict TypeScript settings and `@/*` path alias.
- `.env.example`: documented runtime configuration.
- `src/libs/env.ts`: validated env schema and defaults.
- `src/features/site/site.config.json`: public product metadata, locale list,
  SEO, social links, organization data, images, theme, manifest path.
- `Dockerfile`: production standalone container.
- `docker-compose.yml`: local container runner.
- `.github/workflows/check.yml`: typecheck, lint, knip, unit tests, build.
- `.github/workflows/playwright.yml`: browser tests.

## Environment Model

The app validates env vars through `@t3-oss/env-nextjs` in `src/libs/env.ts`.

Server variables:

- `BETTER_AUTH_URL`
- `BETTER_AUTH_SECRET`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `AUTH_ADMIN_EMAILS`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `SENTRY_DSN`

Client variables:

- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED`
- `NEXT_PUBLIC_AUTH_ADMIN_EMAILS`
- `NEXT_PUBLIC_DEMO_MODE`
- `NEXT_PUBLIC_SENTRY_DSN`

Defaults are intentionally development-friendly, but production must provide a
real `BETTER_AUTH_SECRET` and deployment-specific URLs.

## Auth and Permissions

BetterAuth is initialized in `src/features/auth/lib/auth.ts`.

The current role model is intentionally small:

```text
user  -> dashboard.view:user
admin -> dashboard.view:user, dashboard.view:admin
```

Role assignment comes from:

1. `AUTH_ADMIN_EMAILS` for real users.
2. `src/features/auth/demo/accounts.ts` when demo mode is enabled.
3. `user` as the fallback role.

When adding roles, update:

- `src/features/auth/rbac/permissions.ts`
- `src/features/auth/rbac/roles.ts`
- protected route slots or layouts, if the role needs separate navigation
- tests under `tests/auth/` and `src/features/auth/**/*.test.ts`

## Internationalization

Locale data is split between:

- `src/features/site/site.config.json`: supported locale list, names, and text
  direction.
- `messages/*.json`: translation messages.
- `src/features/i18n/routing.ts`: cookie-based locale routing.
- `src/features/i18n/request.ts`: next-intl request configuration.

The locale cookie is `NEXT_LOCALE`. Arabic is configured as RTL; layout code
uses locale direction from site config.

## Data Fetching Pattern

The default data path for browser-interactive features is:

```text
component hook -> TanStack Query -> apiFetch -> /api or external API
```

`src/libs/api-client.ts` creates an `ofetch` client with credentials included
and an optional Zod response parser. `src/features/users/` is the example module
for this pattern.

## Deployment Shape

The Next.js config uses `output: 'standalone'`. Docker builds run `npm run build`
and copy the standalone server, static assets, and `public/` files into the
runner image.

The health endpoint is:

```text
GET /api/health -> { "status": "ok" }
```

Container health checks use that endpoint.

## Maintenance Notes

- Treat `site.config.json` as the rebranding center.
- Keep demo auth clearly separated from production auth.
- Keep protected data access on the server when it affects authorization.
- Keep browser data fetching typed through schemas where possible.
- Run Playwright for auth, navigation, route, and visible UI changes.
- Update `README.md`, `AGENT.md`, and this file when foundational behavior
  changes.
