# Stress Escape

Stress Escape is a calm, adaptive student companion that turns academic pressure into one clear next step through check-ins, focused study sessions, meaningful breaks, and progress feedback.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/stress-escape/src/App.tsx` — client-side routes, demo state, and product interactions
- `artifacts/stress-escape/src/index.css` — shared visual tokens and global styling
- `artifacts/stress-escape/package.json` — frontend scripts and dependencies
- `lib/api-spec/openapi.yaml` — shared API contract (currently unchanged; this prototype uses in-memory demo data)

## Architecture decisions

- The first build is frontend-only so the complete product loop can be demonstrated without requiring external accounts or services.
- Demo state is intentionally centralized in the app so navigation, study sessions, tasks, music, check-ins, and XP all feel connected.
- Authentication and personalization screens are represented as privacy-conscious prototype flows and can be connected to managed auth later.

## Product

- Welcome, login, registration, and first-time setup
- Smart check-in that adapts the next study action to activity, mood, and available time
- DBMS exam plan, active study timer, break selection, and post-break re-check
- Task management, music library/player, EmoAI companion, wellness activities, stress scenarios, progress, profile, and privacy settings
- Responsive desktop sidebar, mobile drawer, and compact bottom navigation

## User preferences

_No project-specific preferences recorded yet._

## Gotchas

- The app is a demo prototype with in-memory state; refreshing the page resets the demo state.
- Keep the main loop easy to demonstrate: landing → setup → check-in → adaptive plan → study → break → re-check → progress.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
