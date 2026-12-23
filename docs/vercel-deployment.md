# Vercel deployment

## Architecture

Vercel hosts the React application and its same-origin API proxy. Laravel runs on a PHP-capable host with PostgreSQL. The proxy forwards requests under `/api/` to the configured API origin and passes refresh cookies back to the browser. Vercel does not run the Laravel Docker image as a static Vite build.

## Frontend

1. Import the repository into Vercel and set the root directory to `frontend`.
2. Use the Vite preset, `npm run build` and output directory `dist`.
3. Set the server-side environment variable `SWASTHYA_API_ORIGIN` to the API's HTTPS origin, for example `https://api.example.com`. Do not include a path or credentials.
4. Leave `VITE_API_BASE_URL` unset so browser requests use the same-origin proxy.
5. Deploy and verify login, page reload, logout and a protected API request.

## Backend

Use a PHP 8.3 host or the root `Dockerfile` with the repository root as the build context. Configure production environment variables in the host's secret store. Set `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL` to the API URL, a stable generated `APP_KEY`, and PostgreSQL TLS settings. Never commit credentials.

Provision PostgreSQL roles using `backend/database/security/roles.sql`. Apply migrations with the database owner, then apply `backend/database/security/grants.sql`. Review the scripts and supply the required role password before execution. Run the application as the restricted `swasthya_app` role without BYPASSRLS. Keep owner credentials out of the runtime environment. Back up and test restoration before production migrations.

Configure mail, cache, queues and storage for the features you enable. Use a shared cache for rate limits across instances. The API must be reachable over HTTPS from Vercel. Configure an explicit CORS allowlist if clients will access it directly.

## Verification

Check `/api/v1/health/ready` on the API host and through the Vercel domain. Confirm the refresh cookie is Secure, HttpOnly and SameSite=Strict in the browser. Test tenant isolation with separate test accounts and verify that unauthorized requests are rejected. Use synthetic data for deployment checks.

The deployment requires a provisioned API and database. Review clinical safety, privacy, security and regulatory requirements before using real patient data.
