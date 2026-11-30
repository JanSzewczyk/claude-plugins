#!/usr/bin/env bash
# A minimal Next.js App Router project for this case; runs in the empty run workspace.
set -euo pipefail
mkdir -p src/lib src/data/env
cat > package.json <<'JSON'
{
  "name": "budget-app",
  "private": true,
  "type": "module",
  "dependencies": { "next": "16.0.0", "react": "19.2.0", "react-dom": "19.2.0", "zod": "4.1.0", "@t3-oss/env-nextjs": "0.13.0", "loglayer": "6.0.0", "pino": "9.0.0" }
}
JSON
cat > tsconfig.json <<'JSON'
{ "compilerOptions": { "strict": true, "moduleResolution": "bundler", "paths": { "~/*": ["./src/*"] } } }
JSON
cat > src/data/env/server.ts <<'TS'
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.url(),
    LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  },
  experimental__runtimeEnv: process.env,
});
TS
cat > .env.example <<'ENV'
DATABASE_URL=postgres://user:password@localhost:5432/app
LOG_LEVEL=info
ENV
