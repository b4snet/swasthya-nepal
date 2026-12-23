# Swasthya Nepal

Swasthya is a multi-tenant hospital management application built with React, TypeScript, Laravel and PostgreSQL.

## Repository

| Directory | Purpose |
| --- | --- |
| `frontend/` | React and Vite application, including the Vercel API proxy |
| `backend/` | Laravel API, database migrations and tests |
| `supabase/` | Supabase-related configuration and functions |
| `docs/` | Supporting project documentation |

## Local development

Install Node.js 20.19+ or 22.12+, PHP 8.2+, Composer and PostgreSQL 16 with the PHP PostgreSQL extension.

1. In `backend/`, run `composer install`, copy `.env.example` to `.env`, and configure the database and application URL.
2. Run `php artisan key:generate`. Provision the PostgreSQL roles and apply migrations using the instructions in [deployment](docs/vercel-deployment.md).
3. Start the API with `php artisan serve`.
4. In `frontend/`, run `npm ci` and `npm run dev`. Open the URL printed by Vite.

## Vercel deployment

Deploy `frontend/` as the Vercel project root. Set `SWASTHYA_API_ORIGIN` to the HTTPS origin of your separately hosted Laravel API. See the [deployment guide](docs/vercel-deployment.md) for database setup, security and verification.

## Verification

Run `npm test` and `npm run build` in `frontend/`. Copy `backend/.env.testing.example` to `backend/.env.testing`, then run `php artisan test` against a disposable PostgreSQL test database configured with the application role. Supply database credentials through environment variables. GitHub Actions also runs the project checks.

## Documentation

Architecture, security and clinical governance records remain in the repository. Start with [architecture](ARCHITECTURE.md), [security](SECURITY.md), [tenancy](TENANCY.md) and [clinical safety](CLINICAL_SAFETY.md). Historical reports may describe earlier project states.
