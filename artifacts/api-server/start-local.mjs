import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';

const localEnv = new URL('./.env', import.meta.url);
const frontendEnv = new URL('../stress-escape/.env', import.meta.url);

if (existsSync(localEnv)) loadEnvFile(localEnv);
if (existsSync(frontendEnv)) loadEnvFile(frontendEnv);

if (!process.env.CLERK_PUBLISHABLE_KEY && process.env.VITE_CLERK_PUBLISHABLE_KEY) {
  process.env.CLERK_PUBLISHABLE_KEY = process.env.VITE_CLERK_PUBLISHABLE_KEY;
}

if (!process.env.OPENAI_API_KEY && process.env.OPEN_API_KEY) {
  process.env.OPENAI_API_KEY = process.env.OPEN_API_KEY;
}

process.env.NODE_ENV ??= 'development';

await import('./dist/index.mjs');
