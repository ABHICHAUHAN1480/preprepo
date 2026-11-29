# ISRO CSE Practice Lab

[![CI](https://github.com/ABHICHAUHAN1480/preprepo/actions/workflows/ci.yml/badge.svg)](https://github.com/ABHICHAUHAN1480/preprepo/actions/workflows/ci.yml)

**A multi-user exam-prep platform for the ISRO Scientist/Engineer 'SC' Computer Science exam.** Learners practise from a curated bank of 886 questions, sit timed mocks that are graded on the server, and review their mistakes. A Leitner spaced-repetition queue brings missed questions back on a schedule. Topic analytics show where accuracy and speed are slipping. An optional AI tutor explains any graded question.

**Live demo:** [preprepo.vercel.app](https://preprepo.vercel.app) (create a free account to try it).

> The first request after a quiet period can take up to a minute while the free-tier API wakes up.

## Highlights

- **Server-authoritative exams.** Answer keys never reach the browser before grading. Every session freezes a snapshot of its questions, and the server enforces mock deadlines and scores the attempt. Writes use optimistic concurrency, so a submit racing a late answer can never change a score.
- **Spaced repetition (Leitner).** Wrong answers, and correct answers marked "unsure", enter box 1. Recalling a question when it is due moves it up a box (1 → 3 → 7 → 14 → 30 days). Missing it sends it back to box 1. The queue is derived from attempt history, so it needed no migration and survives backup and restore.
- **Topic insights.** Each topic shows its accuracy, latest-answer accuracy, average time per answer, coverage and a 12-week trend, with the weakest topics first. The charts are hand-built in SVG and keyboard-accessible.
- **Real multi-tenancy.** Accounts use salted scrypt password hashes and revocable sessions stored as hashed tokens in MongoDB. Every session, result, note and export is scoped to its owner. Another user's IDs return 404.
- **Bounded AI tutor.** Follow-up questions go to Groq only after an answer is graded. Each request has a token cap, a timeout, per-account hourly limits, a global daily budget and a size cap on chat history. AI replies can never change a grade.
- **Content pipeline.** An importer parses the study handbook's Markdown into questions, applies reviewed corrections, verifies the original additions with executable checks, and quarantines ambiguous items.

## Screenshots

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="Dashboard" width="32%">
  <img src="docs/screenshots/review.png" alt="Spaced-repetition review queue" width="32%">
  <img src="docs/screenshots/topics.png" alt="Topic insights" width="32%">
</p>

## Features

| Area | What you get |
|---|---|
| Practice | Topic, subject, mixed, quick, difficulty, incorrect, bookmarked, unanswered, weak-topic, revision and **review-due** modes. Each answer is graded on submit, with the source explanation, a worked solution and a concept takeaway. |
| Mock exams | Configurable count, duration, negative marking and subject balancing. A server-enforced deadline with auto-submit, a question palette, mark-for-review, and a results page with per-subject and per-topic breakdowns. |
| Review queue | A Leitner queue on its own page and a dashboard card: due count, box distribution, a 7-day forecast, the most overdue questions, and one-click review sessions that serve the most overdue first. |
| Analytics | First-attempt and repeat accuracy, subject coverage, the mock score trend, weak topics, frequently missed questions, first-vs-latest improvement, and **topic insights** with weekly accuracy and time trends. |
| Study tools | Bookmarks, personal notes, question-error flags, revision sheets, and a searchable question bank with a coverage table. |
| AI tutor (optional) | After grading, ask "explain more simply", "why is B wrong?" and similar follow-ups, answered by a Groq-hosted model. |
| Data ownership | Export your progress as JSON. Restore merges it in a single transaction without overwriting existing records. |

The bundled bank has **890 candidate questions: 886 eligible and 4 held for review**. That includes 12 original additions and 7 documented corrections. Not every supplied answer key has been independently verified, and some topic and type labels are inferred. Questions labelled as PYQ-inspired are paraphrased practice, not reproductions of official papers. Mocks can be configured freely and do not claim to simulate the official exam. This project is not affiliated with or endorsed by ISRO.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite 7, React Router 7, Zustand, Tailwind CSS 4, react-markdown with KaTeX, Recharts and hand-written SVG charts |
| Backend | Node.js 22, Express 5, TypeScript, Zod validation, Mongoose 9 |
| Database | MongoDB Atlas (replica set, needed for multi-document transactions) |
| AI | Groq Chat Completions API (`openai/gpt-oss-20b` by default) |
| Testing | Vitest, Testing Library, Supertest, mongodb-memory-server (in-memory replica set) |
| Delivery | GitHub Actions CI, Vercel (client), Render (API) |

## Architecture

```text
┌──────────────────────────────┐  same-origin /api/*  ┌───────────────────────────────┐
│ Browser: React SPA on Vercel │ ───────────────────► │ Vercel rewrite /api/:path*    │
│ HTTP-only, SameSite cookie   │                      └──────────────┬────────────────┘
└──────────────────────────────┘                                     │
                                                                     │
                                                                     ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│ Express 5 API on Render (TypeScript, Zod validation)                                │
│  access.ts    accounts, scrypt, hashed session tokens, origin checks, rate limit    │
│  sessions.ts  question snapshots, server-side grading, deadlines, __v guards        │
│  progress.ts  attempt history, practice filters, dashboard analytics                │
│  review.ts    Leitner queue derived from attempts (no extra collection)             │
│  insights.ts  per-topic accuracy and time, weekly trends, weakest first             │
│  backup.ts    export and transactional, idempotent restore                          │
│  tutor.ts     graded-only context, per-user and daily budgets ─────► Groq API       │
└────────────────────────────────────────┬────────────────────────────────────────────┘
                                         ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│ MongoDB Atlas (replica set)                                                         │
│  questions · sessions · questionstates · users · authsessions · authratelimits      │
└─────────────────────────────────────────────────────────────────────────────────────┘
                                         ▲
                                         │ npm run import (offline, idempotent)
┌─────────────────────────────────────────────────────────────────────────────────────┐
│ Offline content pipeline: server/resources/*.md + server/content/*.json             │
│  parser.ts → bank.ts (corrections, verified additions, quarantine) → import.ts      │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

The two packages deploy independently. Each has its own `package.json`, lockfile, `.env.example`, tests and README. **There is no root npm package. Run npm commands inside `server/` or `client/`.**

```text
client/                 React app and Vercel configuration
server/                 Express API and Render configuration
  src/services/         sessions, progress, review, insights, backup, tutor
  resources/            Study handbook Markdown and revision sheets
  content/              Reviewed corrections and original question additions
.github/workflows/      CI (typecheck, test and build for both packages)
```

## Run locally

Requires Node.js **22.12+**, npm, and MongoDB (Atlas or a local replica set; transactions are used for progress restore).

```bash
# Terminal 1: API
cd server
npm ci
test -f .env || cp .env.example .env   # then set MONGODB_URI in server/.env
npm run import:preview                 # dry run: parse and validate the question bank
npm run import                         # one-time seed of a new database
npm run dev                            # http://127.0.0.1:4000
```

```bash
# Terminal 2: client
cd client
npm ci
npm run dev                            # http://127.0.0.1:5173 (proxies /api to port 4000)
```

Open http://127.0.0.1:5173 and choose **Create an account**. Skip the import if you are connecting to a database that already has questions. To preview a production build, run `npm run build && npm start` in `server/`, then `npm run build && npm run preview` in `client/`.

## Configuration

Copy each package's `.env.example`. Never commit a real `.env`.

| Variable | Package | Required | Purpose |
|---|---|---|---|
| `MONGODB_URI` | server | yes | MongoDB connection string. |
| `MONGODB_DB_NAME` | server | no | Database name (default `isro_cse_practice_lab`). |
| `CLIENT_ORIGIN` | server | production | Exact HTTPS frontend origin(s), comma-separated, no trailing slash. |
| `PORT`, `NODE_ENV` | server | no | Render supplies `PORT`. `production` turns on secure cookies and origin enforcement. |
| `GROQ_API_KEY` | server | no | Turns on the AI tutor. Practice works without it. |
| `GROQ_MODEL` | server | no | Default `openai/gpt-oss-20b`. |
| `GROQ_USER_HOURLY_LIMIT` | server | no | Follow-ups per account per hour (default `30`). |
| `GROQ_DAILY_LIMIT` | server | no | Follow-ups per API process per UTC day, for all accounts combined (default `1000`). |
| `VITE_API_BASE_URL` | client | no | Public setting. Keep `/api` so cookies stay same-origin. |
| `API_PROXY_TARGET` | client | no | Dev/preview proxy target only. Never bundled. |
| `LIVE_MONGO_TEST` | server tests | no | `1` runs integration tests against your own `MONGODB_URI` (in guarded `isro_cse_test_*` databases) instead of the in-memory server. |

## API overview

All routes are under `/api`. Every route except health and auth needs a signed-in session cookie. Request bodies are validated with Zod and limited to 256 KB, or 5 MB for restore.

| Method and path | Description |
|---|---|
| `GET /health` | Liveness and database status. |
| `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/session` | Account lifecycle. Sign-in attempts are rate-limited per IP. |
| `GET /catalog`, `GET /questions`, `GET /eligible`, `GET /coverage` | Browse the bank and count questions eligible for a filter. Answer keys are never included. |
| `POST /sessions` | Start a practice or mock session (`mode` includes `review`). |
| `GET /sessions`, `GET /sessions/:id` | Session history and the current session view. Keys appear only after grading. |
| `PATCH /sessions/:id/answers/:questionId`, `PATCH /sessions/:id/position` | Save a selection, mark for review, submit a practice answer, or move the cursor. |
| `POST /sessions/:id/submit`, `POST /sessions/:id/finish` | Submit a mock, or finish a practice session. |
| `GET /results/:id` | Mock result with subject and topic breakdown. |
| `GET /states`, `PUT /states/:id` | Bookmarks, notes and question-error flags. |
| `GET /analytics` | Dashboard metrics, including the review-queue summary. |
| `GET /analytics/topics` | Per-topic accuracy, time, coverage and 12-week trends, weakest first. |
| `GET /review` | Leitner queue: due count, boxes, 7-day forecast and most overdue items. |
| `GET /references`, `GET /references/:id` | Revision sheets. |
| `GET /export`, `POST /restore` | Progress backup and transactional merge-restore. |
| `GET /ai/status`, `POST /sessions/:id/questions/:questionId/follow-up` | AI tutor availability and follow-up chat. |

## How the review queue works

The queue is computed from the learner's graded attempts. Draft selections and answers in an active mock are ignored. Attempts are replayed in time order through five Leitner boxes with intervals of 1, 3, 7, 14 and 30 days:

1. A wrong answer puts the question in box 1, due one day later.
2. A correct answer marked for review counts as low confidence. A new question enters box 1; a queued question keeps its box and is rescheduled.
3. A correct answer to a question that is **due** moves it up one box. Recall from box 5 graduates it.
4. A correct answer **before** the due time doesn't promote the question, because it was seen too recently to test recall. A wrong answer always counts.

Retired or quarantined questions drop out automatically. Review sessions are practice-only and serve the most overdue questions first.

## Tests

```bash
cd server && npm run typecheck && npm test && npm run build
cd client && npm run typecheck && npm test && npm run build
```

- **Server: 84 tests.** These cover parser and import regressions, scoring, account security, request-size limits, and the tutor's prompt bounds and quotas (Groq is mocked). They also cover the Leitner scheduler and topic insights. **25 integration tests** run the real Express app against an in-memory MongoDB replica set started by Vitest's global setup. They cover concurrent grading, mock deadlines, cross-account isolation, transactional restore, legacy migration, the review queue and topic analytics. No real database or API key is needed.
- **Client: 29 tests.** These cover sign-in flows, the tutor chat, Markdown and KaTeX rendering, the review queue page and dashboard card, and the topic-insights table and accessible SVG charts.
- **CI** runs `npm ci`, typecheck (source and tests), test and build for both packages on Node 22 for every push and pull request ([workflow](.github/workflows/ci.yml)). No linter is configured.

## Deployment

| Platform | Root directory | Build | Start / output |
|---|---|---|---|
| Render (API) | `server` | `npm ci --include=dev && npm run build` | `npm start`, health check `/api/health` |
| Vercel (client) | `client` | `npm run build` (install `npm ci`) | `dist` |

[`client/vercel.json`](client/vercel.json) rewrites `/api/*` to the Render service. This keeps API calls and the HTTP-only cookie on the frontend origin. Set that exact Vercel origin in Render's `CLIENT_ORIGIN`. `server/render.yaml` is an optional Blueprint. See the [Render guide](server/README.md) and the [Vercel guide](client/README.md).

To enable the tutor, set `GROQ_API_KEY` in Render's environment and restart. The tutor receives the current question, its explanation, the learner's answer and recent chat. Chat history stays in the browser tab and is not part of backups.

## Security notes

- Passwords are hashed with salted scrypt. Session tokens are random and stored only as SHA-256 hashes, expire after 8 hours, and are revoked on logout. Production cookies are `Secure`, `HttpOnly`, `SameSite=Lax` and scoped to `/api`.
- In production, mutations need an allowed `Origin` header. Development rejects unknown hosts, which guards against DNS rebinding. Sign-in and registration share a database-backed limit of 30 attempts per IP per 15 minutes.
- Registration is open. Email verification and password reset are not implemented, so store your password safely.
- The tutor's request budget is process-wide. If you run several API instances, each enforces its own copy of the limits.

## Existing progress and legacy data

Upgrading from the old single-owner version does not hand old progress to the first person who registers. Unowned records stay hidden until an operator assigns them from a trusted terminal:

```bash
cd server
npm run accounts:assign-legacy -- your-email@example.com
```

The command is transactional and repeatable. It assigns only unowned records. When a legacy note conflicts with an existing note, the existing account note wins. On startup the server replaces the old globally unique bookmark index with a per-account one. Back up the database before upgrading, and stop old API instances while you do. `OWNER_PASSWORD` and `SESSION_SECRET` are no longer used.

## Content and backups

The importer reads only `server/resources/` and the editorial overlays in [`server/content/reviews.json`](server/content/reviews.json) and [`server/content/additions.json`](server/content/additions.json). After changing them, run `npm run import:preview`, review the generated `server/content-import-report.json`, then run `npm run import`. Both generated files are gitignored. Imports are idempotent: they preserve existing session snapshots, quarantine ambiguous records and retire removed questions.

Use **Analytics → Export progress** for private backups. Restore validates the whole file and merges missing records into the signed-in account. Repeated restores do not duplicate data. It needs a replica set and accepts files up to 5 MB. Keep backups out of Git.

## Troubleshooting

- **MongoDB connection fails:** check `server/.env`, Atlas network access and the database user's privileges.
- **Hosted sign-in fails:** check the Render URL in `vercel.json`, the exact `CLIENT_ORIGIN`, and database connectivity.
- **Tutor unavailable or rate-limited:** check `GROQ_API_KEY` and `GROQ_MODEL`, restart the API, and wait out any per-hour or daily limit.
- **Port conflict:** change the server `PORT` and the client's `API_PROXY_TARGET` together.
- **In-memory MongoDB fails to start in tests:** the first run downloads a MongoDB binary. Offline local runs skip the integration suite with a warning; CI treats it as a failure.
- **Backend sleeps:** persisted deadlines stay authoritative. Expired mocks are finalized on the next relevant request.

## Author

**Abhishek Chauhan** · [Portfolio](https://portfolio-nine-rust-41.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/abhishek-chauhan-a5b717259/)
