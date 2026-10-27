# ISRO CSE Practice Lab

A multi-user exam preparation app built with React, Vite, TypeScript, Express and MongoDB. Practice from supplied study material, take timed mocks, review mistakes and track progress. Optional Groq tutoring answers follow-up questions after grading.

## Repository structure

```text
client/                 Independent React application and Vercel configuration
server/                 Independent Express API and Render configuration
  resources/            Study Markdown and revision sheets
  content/              Reviewed corrections and original question additions
README.md
.gitignore
.gitattributes
```

Both packages include their own `package.json`, lockfile, environment example and tests. **There is no root npm package. Run npm commands inside `server/` or `client/`.** Keep both package lockfiles in Git.

## Run locally

Requires Node.js **22.12+**, npm and MongoDB Atlas or local MongoDB. Atlas or a replica set is required for transactional progress restoration.

In the first terminal:

```bash
cd server
npm ci
# Create configuration only if it does not already exist:
test -f .env || cp .env.example .env
```

Set `MONGODB_URI` in **`server/.env`**. The default database is `isro_cse_practice_lab`. If using a new database, import the bundled questions once:

```bash
npm run import:preview
npm run import
```

Skip the import when connecting to an already populated database. Start the backend:

```bash
npm run dev
```

In a second terminal, starting from the repository root:

```bash
cd client
npm ci
npm run dev
```

Open **http://127.0.0.1:5173** and choose **Create an account**. Each person registers with their own name, email and password (at least 12 characters). The frontend proxies `/api` to the backend on port 4000. For a built local preview, run `npm run build` and `npm start` inside `server/`; run `npm run build` and `npm run preview` inside `client/`.

## Features

- Individual email/password accounts with private progress and revocable HTTP-only sessions.
- Topic, subject, mixed, quick, difficulty, incorrect, bookmarked, unanswered, weak-topic and revision practice.
- Source explanations, worked solutions, formulas, code rendering, bookmarks, notes and question-error flags.
- Saved selections and resume position; timed mocks with server-enforced deadlines and hidden answer keys until submission.
- Server-side scoring, frozen question snapshots, result review and first/repeat-attempt analytics.
- Progress export and transactional restore that preserves existing records.
- Optional follow-up chat after practice grading or in completed mock review.

The bundled bank has **890 candidates: 886 eligible and four held for review**, including 12 original additions and seven documented corrections. Not all supplied answer keys have been independently verified. Some topic/type labels are inferred. PYQ-inspired questions remain paraphrased practice; mocks are configurable rather than a claimed official exam simulation.

## Configuration and deployment

| Setting | Location |
|---|---|
| `MONGODB_URI`, `MONGODB_DB_NAME` | Server only |
| `GROQ_API_KEY`, optional `GROQ_MODEL` | Server only |
| `CLIENT_ORIGIN` | Server; exact Vercel HTTPS origin in production |
| `VITE_API_BASE_URL` | Public client setting; keep `/api` |

Deploy the API on Render and the frontend on Vercel:

| Platform | Root directory | Build | Start/output |
|---|---|---|---|
| Render | `server` | `npm ci --include=dev && npm run build` | `npm start` |
| Vercel | `client` | `npm run build` (install: `npm ci`) | `dist` |

Replace the Render URL placeholder in [client/vercel.json](client/vercel.json). Its `/api` rewrite keeps API calls and the HTTP-only account cookie on the frontend origin. Set that exact origin in Render's `CLIENT_ORIGIN`. Accounts are required both locally and in production. MongoDB stores salted password hashes and hashed, expiring session tokens. No shared password, JWT secret or paid authentication service is required.

See the complete [Render setup](server/README.md) and [Vercel setup](client/README.md). Each account has separate sessions, bookmarks, notes, analytics and backups; the question bank is shared. Installing the code does not publish a deployment.

For Groq, set a valid API key in `server/.env` locally or Render's Environment settings, then restart the backend. **Ask a follow-up** sends the current question, explanation, selected answer and recent conversation to Groq. AI replies cannot change grades. Chat history stays in the browser tab and is not part of progress backups. Regular practice works without Groq.

## Existing progress and account security

Upgrading does not assign old single-owner progress to the first person who registers. Existing records stay in MongoDB, invisible to new accounts. After you register your own account, assign the legacy records to it from a trusted terminal:

```bash
cd server
npm run accounts:assign-legacy -- your-email@example.com
```

Use the email you registered. This operator-only command requires database access and Atlas or a replica set. It assigns only unowned records, is repeatable, and preserves existing account notes if they conflict. Conflicting legacy notes remain unassigned in the database. No public claiming endpoint exists. Server startup replaces the old globally unique bookmark index with a per-account compound index before accepting requests. Back up your database before upgrading and stop old API instances during the upgrade.

Old owner cookies no longer work. `OWNER_PASSWORD` and `SESSION_SECRET` are unused and can be removed from your local/Render environment. Sign in again with an individual account. Sessions expire after eight hours; sign-out revokes the current session in MongoDB. Tabs recheck account identity when focused. Passwords use salted scrypt ([Node crypto documentation](https://nodejs.org/api/crypto.html#cryptoscryptpassword-salt-keylen-options-callback)); raw passwords and session tokens are never stored in MongoDB.

Registration is open. Email addresses are login identifiers; email verification and forgotten-password recovery are not implemented. No mail provider is needed. Store your password safely. Authentication attempts are rate-limited in MongoDB; the optional Groq request budget remains process-wide and shared between accounts.

## Content and backups

The importer reads only `server/resources/` and the editorial overlays in [server/content/reviews.json](server/content/reviews.json) and [server/content/additions.json](server/content/additions.json). After intentionally updating them, run `npm run import:preview`, review its output, then run `npm run import` **inside `server/`**.

Preview does not write to MongoDB. Imports preserve progress and session snapshots, quarantine ambiguous records and retire removed managed questions. Generated output is written to `server/question-bank.json` and `server/content-import-report.json`; these files are ignored by Git.

Use **Analytics → Export progress** for private backups. Restore validates the full file, requires matching sources and merges missing records into the signed-in account without replacing existing sessions or notes. Restored sessions receive new IDs with a per-account import identity; repeated restores do not duplicate them and shuffled option order is preserved. It requires Atlas or a replica set and accepts files up to 5 MB. Keep backups out of Git.

## Tests and builds

Inside `server/`:

```bash
npm test                      # Live MongoDB tests are skipped
LIVE_MONGO_TEST=1 npm test     # Include isolated MongoDB integration tests
npm run build
```

Inside `client/`:

```bash
npm test
npm run build
```

Live server tests create and drop only guarded `isro_cse_test_*` databases. Use a MongoDB user with test-database permissions; tests never clear the study database. Groq replies are mocked in tests. The optional root Playwright suite and cross-package scripts have been removed from the repository layout; package tests remain available.

## Git and local files

Commit `client/`, `server/`, their lockfiles, documentation and Git configuration. Ignore rules exclude credentials, dependencies, builds, generated reports, private backups and provider state. Only blank `.env.example` templates should be committed.

The original root `resources/` directory is preserved locally and ignored; deployable copies are tracked under `server/resources/`. Historical reports and removed optional tooling are retained in ignored `.local-archive/`. Neither local archive is needed after cloning. **`server/.env` is the active local configuration.**

Before committing, inspect `git status --short` and `git diff --cached --stat`. Do not force-add ignored credentials or private archives.

## Troubleshooting

- **MongoDB connection fails:** check `server/.env`, Atlas network access and database-user privileges.
- **Hosted sign-in fails:** check the Render URL rewrite, exact `CLIENT_ORIGIN`, account email/password and database connectivity.
- **Groq chat is unavailable:** check its server-side key/model, restart the API and retry after any rate limit.
- **Port conflict:** change server `PORT` and the client's `API_PROXY_TARGET` together.
- **A held question is unavailable:** inspect the generated import report; ambiguous questions are excluded from grading.
- **Backend sleeps:** persisted deadlines remain authoritative; expired mocks finalize on the next relevant request after wake-up.
