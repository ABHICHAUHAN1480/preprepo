# ISRO CSE Practice Lab — Vercel client

This directory is independently deployable: package.json, lockfile, index.html, Vite/TypeScript configuration, React source, test fixtures and vercel.json are all local. No server imports, parent config, resource directory, or backend secrets are used in the browser build.

## Vercel settings

1. Import the repository and set **Root Directory** to `client` (or `.` if this folder is its own repository).
2. Select **Vite**, Install Command `npm ci`, Build Command `npm run build`, Output Directory `dist`.
3. In this directory's `vercel.json`, replace `https://YOUR-RENDER-SERVICE.onrender.com` with the actual Render API origin. Keep `/api/:path*` on the destination. The placeholder must be replaced before deployment.
4. Keep `VITE_API_BASE_URL=/api` (the default). The rewrite forwards `/api/*` to Render; React Router paths fall back to index.html. It also keeps the owner login cookie on the Vercel origin, avoiding third-party-cookie problems.
5. Set the exact Vercel origin in the Render server's `CLIENT_ORIGIN`. Configure its OWNER_PASSWORD and SESSION_SECRET, then open the frontend and sign in.

No private environment variables belong here. In particular, never add GROQ_API_KEY, MONGODB_URI, OWNER_PASSWORD or SESSION_SECRET to this project. Anything prefixed with VITE_ is public build-time data. `.env.example` lists only public/local proxy settings. The Render service URL in vercel.json is public, not a secret.

Do not point VITE_API_BASE_URL directly at a different site for the recommended deployment: the login uses SameSite=Lax cookies and is intended to flow through the same-origin `/api` proxy. If the Render URL changes, update vercel.json and redeploy. Preview URLs are not automatically authorized; explicitly add any desired preview origin to Render's CLIENT_ORIGIN.

## Local commands

```bash
npm ci
npm run dev
npm run build
npm run preview
npm test
```

The dev server runs at http://127.0.0.1:5173 and proxies `/api` to http://127.0.0.1:4000. Run the API separately. `API_PROXY_TARGET` can override the proxy target for dev/preview; it is not embedded in browser code. Example: `API_PROXY_TARGET=http://127.0.0.1:4317 npm run preview -- --port 4318`.

If the hosted page loads but sign-in does not, check the Render rewrite URL, Render health, exact CLIENT_ORIGIN, and owner credentials. A first request can take longer if the backend is waking from a sleeping plan. Refreshing `/session/...`, `/result/...` and other React routes is supported by the SPA fallback.

Groq follow-up chat works after practice submission or in completed mock review when the API's optional key is configured. All provider calls and grading remain on the server. Chat history is temporary browser-tab storage, not a substitute for MongoDB progress.

Reference: [Vercel external rewrites](https://vercel.com/docs/routing/rewrites).
