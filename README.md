# Stress Escape

Stress Escape is a calm, adaptive student wellbeing and study companion that turns academic pressure into one clear next step through emotional check-ins, focused study blocks, mindful breaks, interactive mini-games, peer study pods, and Sprouty (EmoAI).

## Structure

- `apps/web` (`@workspace/web`) — React 19, Vite 7, Tailwind CSS v4, Wouter, and Clerk UI
- `apps/api` (`@workspace/api`) — Express 5 API mounted under `/api`
- `packages/db` (`@workspace/db`) — PostgreSQL pool and Drizzle ORM schema
- `docs/` — Project setup guide (`docs/SETUP.md`) and project abstract (`docs/Stress_Escape_Abstract.html`)

## Quick Start

```powershell
pnpm install
pnpm run db:push
```

Run backend & frontend in separate terminals:

```powershell
pnpm run dev:api
pnpm run dev:web
```

See [docs/SETUP.md](./docs/SETUP.md) for full environment configuration and Windows notes.
