# ISRO CSE Practice Lab — Render API

This directory is independently deployable. Its package.json, lockfile, TypeScript configuration, resources, editorial content, importer, tests and compiled output are all inside this directory. No parent repository files or client build are required. Original resources elsewhere in the development repository are archival copies, not runtime dependencies.

## Render settings

Create a **Web Service**, Node runtime:

| Setting | Value |
|---|---|
| Root Directory | `server` (use `.` if this folder is its own repository) |
| Build Command | `npm ci --include=dev && npm run build` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |
| Node | 22.x (at least 22.12); use the latest patch in that major |

`render.yaml` is an optional Blueprint. When using the two-folder repository, select `server/render.yaml` as the Blueprint path; it declares rootDir `server`. For a repository containing only this folder, remove that rootDir entry. Dashboard configuration above needs no Blueprint.

Render supplies PORT; production binds `0.0.0.0`. Builds emit `dist/index.js`. Startup loads only this folder's `.env` locally; Render environment variables take precedence. Never upload `.env` to Git.

## Environment

| Variable | Set on Render |
|---|---|
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Your Atlas connection URI; server secret |
| `MONGODB_DB_NAME` | `isro_cse_practice_lab`, or the existing app database name |
| `CLIENT_ORIGIN` | Exact frontend origin, e.g. `https://your-lab.vercel.app`; no slash at the end. Comma-separated exact origins supported. |
| `OWNER_PASSWORD` | A private owner password, at least 16 characters |
| `SESSION_SECRET` | An independently generated secret, at least 32 characters; `openssl rand -hex 32` generates one locally |
| `GROQ_API_KEY` | Optional, for follow-up tutoring; server secret |
| `GROQ_MODEL` | Optional, default `openai/gpt-oss-20b` |

The Blueprint can generate SESSION_SECRET. Set all other secret values in Render's Environment UI. Startup refuses production configuration without the owner password, signing secret and an exact HTTPS frontend origin. No credential is invented or committed. Configure Atlas network access for your Render service and give the DB user the needed app-database permissions.

## Private hosted access

Hosted study routes require an HTTP-only, Secure, SameSite=Lax owner cookie. Use the Vercel `/api` rewrite to this service so API calls and cookies stay on the frontend origin. Do not put passwords, Groq keys or MongoDB URIs in Vercel public variables. Foreign-origin mutations and missing production Origin headers are rejected. Successful login lasts eight hours; rotate SESSION_SECRET to invalidate existing cookies. Login attempts are rate-limited in memory.

This is one private owner's study database, not a multi-account product. Do not share the password expecting separate progress. Run a single API instance unless you add distributed login/Groq rate limits. Preview Vercel URLs require explicit addition to CLIENT_ORIGIN; no wildcard is allowed.

## Content and persistence

MongoDB holds all practice progress. If using the existing populated Atlas database, no re-import is needed. To seed a new database, run **once** from this directory with its Render/Atlas environment configured:

```bash
npm ci
npm run import:preview
npm run import
```

These commands use bundled `resources/` Markdown and `content/` corrections/additions. They report 890 candidates: 886 eligible and four held. Imports are idempotent, preserve session snapshots, and never reset progress. Generated reports are written inside this folder. Do not seed on every HTTP request or put production credentials into a build command. Render's filesystem is ephemeral; generated reports can disappear on redeploy, but MongoDB progress remains.

To update content, edit this package's resources/editorial overlays intentionally, preview, test, then import. The archive outside this directory is not automatically synchronized. Original handbook PDFs are not needed: canonical Markdown chapters and the mirrored Markdown handbook are bundled. Revision sheets load from `resources/chapters/95_master_revision.md` relative to the module, independent of the current working directory.

Expired mocks are finalized by the running worker or the next relevant API request after wake-up/restart. If a hosting plan sleeps, deadlines still use stored server timestamps; the background worker cannot run while the process sleeps. No disk-based progress is used. Restore requires Atlas or a replica set.

## Local commands

```bash
npm ci
# Copy .env.example to .env only if .env does not already exist, then configure MongoDB.
npm run dev
npm run build
npm start
npm test
LIVE_MONGO_TEST=1 npm test
```

Without OWNER_PASSWORD in development, localhost study works as before. To test private login locally, set OWNER_PASSWORD and SESSION_SECRET; development cookies are not Secure. Hosted production always requires authentication. Live tests use isolated `isro_cse_test_*` databases and require create/drop permission; never substitute the production database name.

References: [Render root-directory isolation](https://render.com/docs/monorepo-support), [Render port binding](https://render.com/docs/web-services).
