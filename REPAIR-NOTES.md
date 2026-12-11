# PNG CONNECT repair notes

This archive repairs routing and deployment scaffolding found in the supplied ZIP. It does not connect to or modify any live Cloudflare or Supabase account.

## Repairs included

- Moved the public landing page into `src/app/page.tsx`, where the Next.js App Router discovers it.
- Moved the Supabase OAuth/email confirmation callback into `src/app/auth/callback/route.ts`.
- Added the `/api/numbers/search` route. It validates PNG E.164 numbers and searches only public, available inventory rows through the Supabase anon/authenticated client and existing RLS policy.
- Added `/login`, `/register`, `/forgot-password`, and `/reset-password` pages using the existing server actions.
- Added an authenticated customer `/dashboard` with read-only profile and lease views.
- Added an `/admin` staff-role gate and AAL2 authenticator challenge/enrollment flow.
- Added the root Next.js middleware entry point to refresh Supabase sessions and protect dashboard/admin routes.
- Replaced the truncated Wrangler JSONC with a valid Worker/OpenNext configuration using the existing Worker name, entry point, assets binding, self-reference service binding, compatibility date and observability settings.
- Added the migration at the path referenced by the documentation and corrected `migrate.mjs` to read that path.
- Added `.env.example` and `.gitignore`.

## Required account-specific setup before production

1. Set Cloudflare Workers Builds to the GitHub repository `wilcotrillions/png-connect`, production branch `cd-tradewithme-global`, root directory `/`, build command `npm run build`, deploy command `npx opennextjs-cloudflare deploy`.
2. Add Worker variables `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_APP_URL` in Cloudflare. Use the public/publishable anon key only; never expose a service-role key.
3. Create/verify a Cloudflare Hyperdrive configuration for the intended Supabase PostgreSQL database and configure a binding named `HYPERDRIVE`. The real Hyperdrive ID was not present in the supplied archive, so no ID has been guessed or copied from another branch.
4. Confirm the Cloudflare custom domain/routes remain attached to the existing `png-connect` Worker.
5. Apply the SQL migration only after reviewing it and backing up an existing database. The migration is documented for a fresh project; do not blindly rerun it against a populated production database.
6. Configure Supabase Auth Site URL, callback and password-reset redirect URLs for the production domain, plus SMTP.
7. Install dependencies and run `npm run typecheck`, `npm run cf:build`, then test `npm run preview` before deploying.

## Not implemented by design

The product specification explicitly leaves customer applications, lease creation, payments, carrier/provider provisioning, signed webhooks, verification/KYB and admin mutation endpoints for later work. These require real provider/payment contracts, compliance processes, idempotency and security review. This repair does not fabricate these workflows or mark a number as leased/active.

## Verification limitation

A dependency installation was attempted in this environment but did not complete before timeout. Therefore no successful TypeScript or OpenNext production build is claimed. Run the validation commands above in the repository/Cloudflare build environment and resolve any version-specific compiler or runtime errors before production rollout.
