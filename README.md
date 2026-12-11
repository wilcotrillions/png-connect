# PNG CONNECT

PNG CONNECT is a long-term leasing portal for Papua New Guinea (+675) business numbers. It supports only numbers owned by the operator or expressly allocated under a documented wholesale/numbering agreement. A lease is not a transfer of legal ownership.

## Current implementation

- Public landing page and exact-number search against explicitly public authorised inventory.
- Supabase Auth registration, email verification, login, logout, password reset and cookie-based server sessions.
- Customer dashboard showing profile and verification status.
- Protected staff roles in `user_roles`, not user-editable metadata.
- Administrator routes require an active staff role and verified MFA assurance level `aal2`.
- PostgreSQL schema for profiles, roles, authorised inventory, leases, payments and audit records.

Payments, KYB verification, live carrier provisioning, lease mutation workflows, support tooling and production rate limiting are not yet implemented.

## Stack

- Next.js 15 App Router + TypeScript
- Supabase Auth + Supabase PostgreSQL
- `@supabase/ssr` cookie-based server sessions
- Cloudflare Workers with OpenNext
- Cloudflare Hyperdrive for direct PostgreSQL connectivity

For this full-stack Next.js application, use Cloudflare Workers rather than legacy Pages deployment. Hyperdrive can connect Workers to the Supabase PostgreSQL database.

## Local setup

1. Install Node.js 22+ and npm.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in the public Supabase project URL and publishable/anon key.
4. Create a Supabase project and set its Project URL and publishable/anon key.
5. Set `NEXT_PUBLIC_APP_URL=http://localhost:3000`.
6. Run `supabase/migrations/202612030001_auth_profiles_roles_and_inventory.sql` in Supabase SQL Editor on a fresh project.
7. In Supabase Authentication > URL Configuration, set Site URL to `http://localhost:3000` and allow `http://localhost:3000/auth/callback`.
8. Start with `npm run dev`; open `http://localhost:3000`.

See `docs/SUPABASE-SETUP.md` for the full dashboard setup and `docs/ADMIN-BOOTSTRAP.md` for first administrator setup.

## Cloudflare Workers deployment

1. Create a Hyperdrive configuration using your Supabase PostgreSQL connection string. Use the connection details and SSL settings shown by Supabase.
2. Configure a Cloudflare Hyperdrive binding named `HYPERDRIVE` using the real Hyperdrive ID from your Cloudflare account. This archive intentionally does not invent or reuse an unverified ID.
3. Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_APP_URL` in the Worker environment.
4. Set the production Site URL and exact `/auth/callback` redirect in Supabase.
5. Configure production SMTP and test confirmation and reset emails.
6. Run `npm run typecheck`, `npm run cf:build`, `npm run preview`, then `npm run deploy`.

Never commit `.env`, database credentials or service-role keys. Do not expose a service-role key in browser code. Apply reviewed SQL migrations from a trusted environment, not from web requests.

## Safety boundaries

- Import only numbers with evidence of ownership or written allocation rights.
- Do not query arbitrary carrier numbers or subscriber records.
- Do not activate numbers until identity/KYB, eligibility, consent and local regulatory checks are complete.
- Voice/SMS remain disabled until an authorised provider contract and API documentation are available.
- OTP interception, banking authentication, account recovery and access to another person's messages are prohibited.
- Complete security review, rate limiting, signed/replay-protected webhooks, privacy notice, lease terms, complaints handling, retention policy, backups and incident response before launch.


## Implemented routes in this archive

- `/` — public landing page and authorised-inventory exact-number search.
- `/login`, `/register`, `/forgot-password`, `/reset-password` — Supabase Auth screens.
- `/auth/callback` — Supabase email confirmation and password-reset callback.
- `/dashboard` — authenticated customer profile and read-only lease list.
- `/admin` — staff role gate and administrator MFA enrollment.
- `/api/numbers/search` — exact search against public, available authorised inventory.

The specification's customer application, lease creation, payments, provider provisioning, webhook, and admin mutation APIs remain intentionally unimplemented. They require provider contracts, payment integrations, verification processes and security review; this archive does not simulate them.
