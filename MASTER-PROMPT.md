# Stress Escape — Master Prompt / Handoff

## Current project
Stress Escape is a student wellbeing + study companion web app. The current implementation is a React/Vite frontend, Express API, PostgreSQL/Drizzle data layer, and Clerk authentication.

## Already implemented and working in the current code
- Clerk login/register flow using the user's real Clerk account.
- Authenticated routing and protected pages.
- PostgreSQL/Drizzle backend and user/profile persistence.
- Express API mounted under `/api`.
- Profile setup saves the preferred name through `PATCH /api/profile`.
- Check-in flow with mood/activity/available-time data.
- Adaptive study recommendation endpoint.
- Tasks CRUD/status updates.
- Exam + topic management.
- Focus/study sessions and break sessions.
- Music page and favorite handling.
- Wellness/reset activities and completion tracking.
- Pressure-practice scenarios and completion/XP.
- Progress/XP/streak tracking.
- Profile and settings pages.
- EmoAI conversation endpoint with conversation history and approved-memory context.
- Optional OpenAI integration; deterministic fallback replies exist when no OpenAI key is configured.
- Persistent AI memory controls and conversation clearing.
- Vite development proxy from `/api/*` to the local API server on port 5000.
- Windows-friendly API startup: no Linux-only `export` command.
- API startup can load `artifacts/api-server/.env`; it also reuses the frontend publishable key if present.
- Local defaults: frontend 5173, backend 5000, base path `/`.

## Pages/routes currently present
- `/login` — Clerk sign in.
- `/register` — Clerk sign up.
- `/setup` — preferred-name setup.
- `/check-in` — current activity, mood, available time.
- `/home` — today's dashboard/recommendation.
- `/tasks` — task list and completion.
- `/exam-mode` — exams/topics and priorities.
- `/study` — timed focused study session.
- `/break` — break/recovery flow.
- `/recheck` — post-session recheck.
- `/music` — music/break content.
- `/emoai` — AI companion chat.
- `/wellness` — reset/wellness activities.
- `/scenarios` — pressure-practice scenarios.
- `/progress` — XP/streak/progress.
- `/profile` — profile information.
- `/settings` — AI personalization, theme, memory/chat controls.

## Important remaining work
1. **Environment setup (manual, because secrets cannot be shipped in a ZIP):**
   - `artifacts/stress-escape/.env`: `VITE_CLERK_PUBLISHABLE_KEY=...`
   - `artifacts/api-server/.env`: `DATABASE_URL=...`, `CLERK_SECRET_KEY=...`, and optionally `CLERK_PUBLISHABLE_KEY=...`.
   - `OPENAI_API_KEY` is optional for real EmoAI; the fallback works without it.
2. Run the database schema/migrations against the user's PostgreSQL database if the tables do not already exist.
3. Test the full flow: login → setup name → check-in → home → tasks/exam → study → break → recheck → progress.
4. Replace remaining seeded/demo content with database-managed/admin-managed content where appropriate. Current backend seeds wellness activities, scenarios, and music if those tables are empty.
5. Improve EmoAI production behavior: real model responses, stronger anti-repetition, rate limiting, error states, and a clear privacy policy/consent UX.
6. Replace remaining fixed UI copy/default values with configurable or data-driven values where the product requirements call for it.
7. Improve the visual system for a younger audience without turning the product into a noisy/gimmicky dashboard: stronger hierarchy, playful but calm motion, better empty states, responsive polish, and accessible contrast.
8. Add proper loading/error/empty states to every API-backed page.
9. Add validation, API error handling, and database constraints where needed.
10. Before deployment, move secrets to deployment environment variables and never commit `.env` files.

## Non-negotiable product behavior
- The first useful flow after login is setup/name, then check-in.
- Always use the authenticated user's preferred name; never hardcode a person's name.
- Do not present any mentor's name unless that mentor is actually part of the product data.
- EmoAI must use conversation history and relevant user context so it does not repeatedly say the same thing.
- Avoid fake/demo claims. If a feature needs an API/key, show a clear configuration state rather than pretending it works.
- User data must be isolated by authenticated user ID.
- Keep wellbeing language supportive and non-diagnostic.
- Avoid productivity guilt; recommendations should adapt to mood, time, exam urgency, and progress.

## Windows-specific fix included
The packaged project removes the Replit/Linux-only pnpm overrides that excluded Windows native bindings for Rollup, Lightning CSS, Tailwind Oxide, and esbuild. This is required for local Windows development.

## Local run
Terminal 1:
`cd artifacts/api-server` → `pnpm run dev`

Terminal 2:
`cd artifacts/stress-escape` → `pnpm dev`

Open `http://localhost:5173`.

## Do not redo
Do not reinstall the whole project, replace Clerk, replace PostgreSQL, or create another frontend/backend architecture unless a concrete inspection proves it necessary. The current architecture is already in place; finish and harden it.
