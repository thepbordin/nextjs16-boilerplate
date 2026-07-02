# Agent Instructions

This file is for coding agents working in this repository. Keep changes scoped,
verify against source files, and update docs when behavior or setup changes.

## Project Identity

- This is a Next.js boilerplate forked from
  `salmanshahriar/Next-Elite`.
- It is frontend-first and API-first: do not assume a local database layer.
- The app uses Next.js 16 App Router, React 19, TypeScript 6, npm, and Node.js
  22.12+.
- Package scripts in `package.json` are the source of truth for commands.

## Local Command Convention

When running shell commands in this workspace, prefix commands with `rtk` unless
the command is being run by a tool that cannot use it.

Common commands:

```bash
rtk npm run typecheck
rtk npm run lint
rtk npm run test
rtk npm run check
rtk npm run e2e
rtk npm run build
```

## Source of Truth

- App routes and layouts: `src/app/`
- Protected dashboard routing: `src/app/(protected)/`
- Auth and BetterAuth setup: `src/features/auth/`
- RBAC permissions and guards: `src/features/auth/rbac/`
- i18n routing and locale request config: `src/features/i18n/`
- Site metadata and brand config: `src/features/site/site.config.json`
- Runtime env validation: `src/libs/env.ts`
- API client: `src/libs/api-client.ts`
- UI primitives: `src/components/ui/`
- Shared app-level components: `src/components/shared/`
- Tests: colocated `*.test.ts(x)`, `tests/`, and `e2e/`

## Development Rules

- Prefer existing feature folders and local helpers over new abstractions.
- Use the App Router conventions already present in `src/app`.
- Keep server-only auth and permission checks in server components or helpers.
- Use `requireUser()` and `requirePermission()` for protected server-rendered
  pages.
- Use `apiFetch` with Zod schemas for typed client/API data when practical.
- Put reusable UI primitives in `src/components/ui` only when they are broadly
  reusable; feature-specific UI belongs inside the relevant `src/features/*`
  folder.
- Keep locale keys synchronized across every file in `messages/`.
- Update `src/features/site/site.config.json` instead of hard-coding product
  metadata in layouts or pages.
- Do not introduce a database dependency unless the task explicitly changes the
  architecture.

## Styling and Components

- Tailwind CSS 4 is configured through `src/app/globals.css`.
- shadcn-style component settings live in `components.json`.
- Use `@/components/ui`, `@/libs/utils`, and other configured aliases.
- Use lucide icons when adding common UI controls.
- Match the existing compact SaaS/admin visual language.

## Environment and Secrets

- Start from `.env.example`.
- Never commit real secrets.
- `BETTER_AUTH_SECRET` must be a 32+ character production secret.
- `SKIP_ENV_VALIDATION=true` is acceptable for CI/build contexts without runtime
  secrets.
- Demo mode is controlled by `NEXT_PUBLIC_DEMO_MODE`; production work should
  account for turning it off.

## Verification

For docs-only edits, at minimum inspect the rendered Markdown diff when useful
and run a lightweight text check if available.

For code edits, choose the smallest meaningful gate first, then expand based on
risk:

```bash
rtk npm run typecheck
rtk npm run lint
rtk npm run test
rtk npm run check
rtk npm run build
```

Run Playwright when changing routing, auth flows, navigation, responsive layout,
or browser-visible behavior:

```bash
rtk npm run e2e
```

## Documentation Expectations

- Keep `README.md` user-facing and setup-focused.
- Keep `CONTEXT.md` architecture-focused for maintainers and future agents.
- Keep this `AGENT.md` operational: commands, conventions, and guardrails.
- When changing scripts, env variables, route structure, auth behavior, i18n, or
  deployment, update the docs in the same change.
