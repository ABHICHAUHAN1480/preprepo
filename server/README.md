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
| `GROQ_API_KEY` | Optional, for follow-up tutoring; server secret |
| `GROQ_MODEL` | Optional, default `openai/gpt-oss-20b` |
| `GROQ_USER_HOURLY_LIMIT` | Optional, follow-ups per account per hour (default `30`) |
| `GROQ_DAILY_LIMIT` | Optional, follow-ups per API process per UTC day, for all accounts combined (default `1000`) |

Set secrets in Render's Environment UI. Startup requires an exact HTTPS frontend origin in production. Account sessions are stored in MongoDB; no shared owner password or signing secret is needed. No credential is invented or committed. Configure Atlas network access for your Render service and give the DB user the needed app-database permissions.

## Individual accounts

Every study route requires an account, including local development. Users register with name, email and a password of 12–128 characters. Email is trimmed and case-normalized; a unique index prevents duplicate accounts. Passwords use salted scrypt. Random session tokens are hashed in MongoDB, expire after eight hours, and are revoked by logout. Production cookies are HTTP-only, Secure, SameSite=Lax and limited to `/api`.

Use the Vercel `/api` rewrite so requests and cookies stay on the frontend origin. Foreign-origin mutations and missing production Origin headers are rejected. Auth attempts share a database-backed limit of 30 per IP per 15-minute fixed window. The proxy trust setting assumes one trusted Render edge hop; review it if your hosting topology changes. Preview URLs need explicit CLIENT_ORIGIN entries.

Sessions, results, bookmarks, notes, flags, history filters, analytics, the review queue, backup operations and tutoring all enforce account ownership. Another user's session ID returns 404. The question bank and revision references are shared. There is no admin role, email verification or forgotten-password email service. Registration is open.

Groq follow-ups have several budgets. Each account gets 30 per hour and one request at a time. Each API process allows 1,000 per UTC day, 12 per minute and 2 concurrent requests, shared by all accounts. Each request is capped at 2,048 completion tokens and a 25-second timeout. Client-supplied chat history is trimmed to the newest 12,000 characters before it is sent. Request bodies are limited to 256 KB, except `/api/restore` (5 MB).

On upgrade, stop old API instances. Startup creates the per-account bookmark index before dropping the legacy global questionId uniqueness constraint. Old unowned progress is preserved but hidden. Register the intended owner's account, then run from this folder with trusted database credentials:

```bash
npm run accounts:assign-legacy -- your-email@example.com
```

This repeatable, transactional operator command assigns only unowned sessions/states. Existing account notes win conflicts; conflicting legacy notes remain unassigned. It requires Atlas or a replica set. There is no first-registrant privilege or public legacy-claim endpoint. Old OWNER_PASSWORD/SESSION_SECRET settings are ignored; remove them from Render/local configuration when convenient. Old owner cookies are invalid.

## Authentication endpoints

- `POST /api/auth/register`: `{name, email, password}`; creates an account and signs in.
- `POST /api/auth/login`: `{email, password}`; signs in and rotates the browser session.
- `GET /api/auth/session`: current account identity, never password hashes or tokens.
- `POST /api/auth/logout`: revokes the current session and clears its cookie.

## Study features

- `GET /api/review` returns the Leitner spaced-repetition queue: due count, box distribution, an 8-day forecast and the most overdue items. Practice sessions accept `mode: "review"` to draw due questions, most overdue first. The queue is derived from graded attempts, so no new collection or migration is needed.
- `GET /api/analytics/topics` returns per-topic accuracy, latest-answer accuracy, average practice time, coverage and 12-week trends, sorted weakest first.
- `GET /api/analytics` now also includes a `review` summary for the dashboard.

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
npm run typecheck
npm run build
npm start
npm test                     # unit tests plus integration tests on an in-memory MongoDB replica set
LIVE_MONGO_TEST=1 npm test   # run the integration tests against your own MONGODB_URI instead
```

Local and production study both require registration and sign-in. Development cookies are not Secure, so localhost HTTP works. `npm test` starts a throwaway in-memory replica set through `mongodb-memory-server`; the first run downloads a MongoDB binary, and offline local runs skip the integration suite with a warning. With `LIVE_MONGO_TEST=1`, tests use isolated `isro_cse_test_*` databases and need create and drop permission. Never substitute the production database name.

References: [Render root-directory isolation](https://render.com/docs/monorepo-support), [Render port binding](https://render.com/docs/web-services).
