# Stress Escape — local setup

## What was fixed (this pass)
- `artifacts/api-server/src/routes/app.ts`: 14 route handlers mixed an early
  `return res.status(...).json(...)` with a bare `res.json(...)` at the end,
  which TypeScript's `noImplicitReturns` flags as "not all code paths return
  a value". Added an explicit `return;` after each handler's final response
  call. The API server now typechecks and builds cleanly.
- `artifacts/stress-escape/src/App.tsx`: the installed `@clerk/react@6.14.7`
  is Clerk's newer unified package and no longer matches the older API this
  file was written against:
  - `SignedIn` / `SignedOut` don't exist anymore — replaced with a plain
    `isSignedIn` conditional in `Router()`.
  - `<UserButton afterSignOutUrl="…">` — `afterSignOutUrl` moved to the
    `<ClerkProvider>` level; removed from `UserButton`, added to
    `ClerkProvider` in `App()`.
  - `<SignUp afterSignUpUrl="…">` / `<SignIn afterSignInUrl="…">` — both
    renamed to a single `forceRedirectUrl` prop on each component.
- `pnpm-workspace.yaml`: added `@clerk/shared` to `onlyBuiltDependencies` so
  its native postinstall script is allowed to run under this repo's
  supply-chain policy (see the one-time step below).

The whole workspace (`pnpm run typecheck` and `pnpm run build` for the
frontend and API server) is verified clean as of this pass.

## What was fixed (previous pass)
- Frontend Vite now proxies `/api/*` to the local API server on port 5000.
- API server no longer uses the Linux-only `export` command, so `pnpm dev` works on Windows.
- API server loads `artifacts/api-server/.env` automatically with Node 24.
- API server defaults to port 5000, so `PORT` is optional for local development.
- Added `.env.example` templates for frontend and backend.


## Important Windows fix
The workspace previously excluded Windows native packages for Rollup, Lightning CSS,
Tailwind Oxide, and esbuild because the original project was optimized for Replit's
Linux environment. Those exclusions have been removed in this package so Windows
can install the required `win32-x64-msvc` / `win32-x64` native bindings. Do not
re-add the Windows exclusions if you are developing on Windows.

## One-time environment setup
1. Copy `artifacts/stress-escape/.env.example` to `artifacts/stress-escape/.env`.
2. Put your existing Clerk publishable key in `VITE_CLERK_PUBLISHABLE_KEY`.
3. Copy `artifacts/api-server/.env.example` to `artifacts/api-server/.env`.
4. Put your PostgreSQL connection string in `DATABASE_URL`.
5. Put your Clerk publishable key in `CLERK_PUBLISHABLE_KEY`.
6. Put your Clerk secret key in `CLERK_SECRET_KEY`. Never put the secret key in the frontend `.env`.
7. `OPENAI_API_KEY` is optional; without it EmoAI uses the built-in fallback responses.

## One-time install step
After `pnpm install`, pnpm will report:
`[ERR_PNPM_IGNORED_BUILDS] Ignored build scripts: @clerk/shared@..., esbuild@...`
This is this repo's supply-chain safety policy working as intended (see the
comments at the top of `pnpm-workspace.yaml`) — it isn't a failure, and the
install still succeeds. Run this once to let those two packages' native
postinstall scripts run:
```
pnpm rebuild esbuild @clerk/shared
```
Without this, `esbuild` (used by the API server's build) won't resolve.

## Run
Terminal 1:
```powershell
cd D:\SIH\Stress-Escape\artifacts\api-server
pnpm run dev
```

Terminal 2:
```powershell
cd D:\SIH\Stress-Escape\artifacts\stress-escape
pnpm dev
```

Open `http://localhost:5173`.

Do not commit either `.env` file.
