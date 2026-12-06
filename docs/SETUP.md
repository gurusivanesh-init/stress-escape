# Local Setup & Architecture Guide

## Workspace Layout

```text
├── apps/
│   ├── web/        # React 19 + Vite 7 + Tailwind v4 frontend (@workspace/web)
│   └── api/        # Express 5 REST API (@workspace/api)
├── packages/
│   └── db/         # PostgreSQL + Drizzle ORM schema & pool (@workspace/db)
└── docs/
    ├── SETUP.md
    └── Stress_Escape_Abstract.html
```

## Prerequisites

- Node.js 24+
- pnpm 9+
- PostgreSQL database
- Clerk account keys (and optional `OPENAI_API_KEY` or `GROQ_API_KEY` for live Sprouty LLM responses; deterministic XAI fallback responses work without an API key)

## Environment Setup

1. Copy `apps/web/.env.example` to `apps/web/.env`:
   - `VITE_CLERK_PUBLISHABLE_KEY`
   - `PORT=5173`, `BASE_PATH=/`, `API_PROXY_TARGET=http://localhost:5000`
2. Copy `apps/api/.env.example` to `apps/api/.env`:
   - `DATABASE_URL`
   - `CLERK_PUBLISHABLE_KEY` (can also be inherited from `apps/web/.env`)
   - `CLERK_SECRET_KEY`
   - `OPENAI_API_KEY` / `GROQ_API_KEY` (optional)

Never commit `.env` files.

## Install & Database Push

```powershell
pnpm install
```

If pnpm reports ignored native build scripts under the supply-chain policy (`minimumReleaseAge` in `pnpm-workspace.yaml`), run once:

```powershell
pnpm rebuild esbuild @clerk/shared
```

Push the Drizzle schema to PostgreSQL before first use:

```powershell
pnpm run db:push
```

## Running Locally

Terminal 1 (API server on port 5000):

```powershell
pnpm run dev:api
```

Terminal 2 (Vite dev server on port 5173, proxies `/api/*` to `http://localhost:5000`):

```powershell
pnpm run dev:web
```

Open `http://localhost:5173`.

## Verification

- Typecheck all packages: `pnpm run typecheck`
- Production build: `pnpm run build`
