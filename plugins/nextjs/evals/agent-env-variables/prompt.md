Use the nextjs:nextjs-developer agent for this.

Add two server environment variables to the env module in src/data/env/server.ts: FEATURE_BETA, a flag that is off unless set, and MAX_UPLOAD_MB, the upload limit in megabytes, 10 unless set. Keep the project's setup files in step. Implementation only: no tests, no installs, no build.
