# Stress Escape — Functional Integration Build

This version keeps the existing Stress Escape visual direction but replaces the demo provider with authenticated, database-backed state.

## What is implemented

- Clerk authentication; login/register is the first screen for unauthenticated users.
- Dynamic preferred name; no hardcoded student identity.
- PostgreSQL-backed tasks, exams/topics, check-ins, study sessions, breaks, music, wellness, scenarios, progress and achievements.
- Adaptive recommendation based on deadline, remaining topics, mood, available time and preferences.
- Real HTML5 audio playback plus user-added favourite songs.
- EmoAI conversation endpoint with conversation context, approved-memory separation and a privacy-first fallback.
- Persistent AI memory is separate from session conversation history.
- Profile, AI personalization and memory controls are connected to the API.

## Required environment

Frontend:

`VITE_CLERK_PUBLISHABLE_KEY`

Backend:

`CLERK_SECRET_KEY`
`DATABASE_URL`
`OPENAI_API_KEY` (optional; EmoAI uses a contextual fallback when it is not configured)

Do not commit any secret values.

## Run

Install workspace dependencies with pnpm, then run the frontend and API server using the existing workspace scripts.

Before first use, push the Drizzle schema to the configured PostgreSQL database:

`pnpm --filter @workspace/db push`

The Replit environment supplies its own workflow/ports; local Vite also falls back to port 5173 when `PORT`/`BASE_PATH` are not set.
