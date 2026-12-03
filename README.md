# PNG CONNECT

PNG CONNECT is a long-term leasing portal for Papua New Guinea (+675) business numbers. It supports only numbers owned by the operator or expressly allocated under a documented wholesale/numbering agreement. A customer lease is not a transfer of legal ownership.

## Current implementation stage

This repository now contains the initial web foundation, a public landing page, an inventory-only exact-number search endpoint, and the first PostgreSQL schema migration. Authentication, admin workflows, payment processing, identity verification and live telecom provisioning are not yet production-ready.

## Stack

- Next.js 15 App Router + TypeScript
- PostgreSQL
- `pg` driver
- Cloudflare Workers with the OpenNext adapter
- Cloudflare Hyperdrive for production PostgreSQL connectivity

> Hosting note: Cloudflare's current recommendation for new full-stack Next.js deployments is Workers. This project uses Cloudflare Workers rather than the legacy Pages deployment path because it needs server-rendered routes and server-side database access.

## Local setup

Requirements: Node.js 22+, npm, and a PostgreSQL database.

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and set `DATABASE_URL`.
3. Create a PostgreSQL database named `png_connect` (or update the URL).
4. Apply the initial schema: `psql "$DATABASE_URL" -f prisma/migrations/0001_initial/migration.sql`
5. Start the app: `npm run dev`
6. Open `http://localhost:3000`.

The number search returns results only from `phone_numbers` rows explicitly marked public. No sample real numbers are inserted.

## Cloudflare setup

1. Create or select a Cloudflare Workers project.
2. Create a PostgreSQL database with a provider supported by Hyperdrive.
3. Create a Hyperdrive configuration using that database's connection string: `npx wrangler hyperdrive create png-connect-db --connection-string='postgres://USER:PASSWORD@HOST:5432/DATABASE'`.
4. Put the returned Hyperdrive ID into `wrangler.jsonc` in place of `REPLACE_WITH_CLOUDFLARE_HYPERDRIVE_ID`.
5. Configure the production database schema using a secure migration runner from a trusted network; do not run schema migrations automatically on web requests.
6. Build and preview: `npm run preview`.
7. Deploy: `npm run deploy`.

Never commit `.env`, database credentials, payment secrets or provider API keys. Use Cloudflare secrets for production credentials.

## Safety and compliance boundaries

- Inventory import requires evidence of ownership or written allocation rights.
- Do not query arbitrary carrier numbers or subscriber records.
- Do not activate numbers until identity/KYB, eligibility, consent and local regulatory checks are complete.
- Voice/SMS remain disabled until an authorised provider contract and API documentation are available.
- Do not provide OTP harvesting, banking authentication, account recovery or access to another person's messages.
- Before launch, complete security review, MFA, rate limiting, signed/replay-protected webhooks, privacy notice, lease terms, complaints handling, retention policy, backups and incident response.
