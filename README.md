# Fast ID System — Backend API

REST API for the Fast ID System built with **NestJS 10**, **PostgreSQL 15+**, and **Prisma 6**. Implements all 63 endpoints in `docs/Fast_ID_API_Contract.md`.

## Quick Start

```bash
# 1. Start local PostgreSQL 15 (optional if using Supabase/cloud Postgres)
docker compose up -d --wait

# 2. Configure environment variables
cp .env.example .env
# Fill in DATABASE_URL, JWT_SECRET, CORS_ORIGINS, FRONTEND_BASE_URL, etc.

# 3. Install packages & apply SQL migrations
npm install
npm run migrate

# 4. Run in development mode
npm run start:dev
```

## Scripts

| Command | Description |
|---|---|
| `npm run start:dev` | Start NestJS in watch mode |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start:prod` | Run compiled `dist/main.js` |
| `npm run migrate` | Apply SQL migrations (`prisma migrate deploy`) |
| `npm run prisma:generate` | Generate Prisma client |
| `npm run lint` | Run ESLint across `src/` |
| `npm run format` | Format `src/` with Prettier |

## Key Environment Variables

See `.env.example` for the full list:

- `NODE_ENV` — `development` or `production`
- `PORT` — HTTP port (default `3000`)
- `TRUST_PROXY` — `false` locally, `1` behind Railway / reverse proxy
- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET` — Secret for signing the `fid_session` cookie (min 32 bytes)
- `COOKIE_SAMESITE` — `lax` (same domain) or `none` (cross-domain HTTPS)
- `CORS_ORIGINS` — Comma-separated exact frontend origins (no `*`)
- `FRONTEND_BASE_URL` — Frontend base URL for password-reset links
- `STORAGE_DRIVER` — `local` (`STORAGE_LOCAL_PATH`) or `cloudinary` (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`)
- `EMAIL_DRIVER` — `log` (prints to server logs) or `resend` (`EMAIL_PROVIDER_API_KEY`, `EMAIL_FROM`)
- `PAYMENT_MODE` — `mock` or `disabled`
- `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` — Creates the first `ADMIN` user when no admin exists

## Folder Overview

```text
Fast-ID-api/
├── db/schema.sql                  # Full PostgreSQL 15+ schema
├── docs/Fast_ID_API_Contract.md   # API Contract (63 endpoints, 57 error codes)
├── prisma/                        # Prisma schema & SQL migration
├── Dockerfile & railway.json      # Production container & Railway config
└── src/
    ├── main.ts & app.setup.ts     # Server bootstrap, security headers, CORS, pipes
    ├── app.module.ts              # Root NestJS module, guards, interceptors, filter
    ├── config/                    # Zod environment validation
    ├── database/                  # PrismaService & transaction/locking helpers
    ├── common/                    # Guards, interceptors, filter, pipes, rate limiters, utils
    └── modules/                   # Feature modules (auth, services, applications, attachments,
                                   # credentials, deliveries, notifications, admin-users,
                                   # audit, settings, stats, reference, email, storage, seed, health)
```
