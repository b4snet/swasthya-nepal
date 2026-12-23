# Swasthya Nepal (HMS)

Multi-tenant Hospital Management System for Nepal — built with a **React 18 + TypeScript + Vite** frontend and a **Laravel** backend API.

## Repository Structure

```text
├── frontend/     # React + TypeScript + Vite SPA (Vercel deployable)
├── backend/      # Laravel PHP API (Docker / Railway / Render)
├── supabase/     # Supabase configuration and helpers
├── docs/         # Technical logs & reference assets
└── tests/        # Cross-service tests
```

## Deploy Frontend to Vercel

1. Import this repository in [Vercel](https://vercel.com/new).
2. Set **Root Directory** to `frontend`.
3. Vercel will auto-detect `frontend/vercel.json`:
   - **Framework**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add server-side environment variable:
   - `SWASTHYA_API_ORIGIN` = HTTPS origin of your deployed Laravel API (e.g. `https://your-api.up.railway.app`). Leave `VITE_API_BASE_URL` unset so browser requests use the same-origin `/api/*` proxy in `frontend/api/[...path].js`.
5. Click **Deploy**.

See [docs/vercel-deployment.md](docs/vercel-deployment.md) for backend, PostgreSQL RLS, and verification details.

## Local Development

### Frontend

```bash
cd frontend
npm ci
cp .env.example .env
npm run dev
```

Available scripts:

- `npm run dev` — start Vite dev server
- `npm run typecheck` — run TypeScript checks (`tsc -b --noEmit`)
- `npm run build` — typecheck and build for production
- `npm run test` — run unit tests with Vitest
- `npm run e2e` — run Playwright end-to-end tests

### Backend

See [backend/README.md](backend/README.md) for Laravel setup and Docker deployment details.

## Database / Supabase

See [supabase/README.md](supabase/README.md) for database configuration notes.
