# PNG CONNECT deployment checklist

## Supabase
- [ ] Create Supabase project and apply the reviewed SQL migration.
- [ ] Configure exact local and production Auth callback URLs.
- [ ] Enable email confirmation and configure production SMTP.
- [ ] Test registration, confirmation, login, logout and password reset.
- [ ] Bootstrap first verified admin and verify MFA `aal2`.

## Cloudflare Workers
- [ ] Configure Hyperdrive for Supabase PostgreSQL and update its ID in `wrangler.jsonc`.
- [ ] Configure Supabase public URL/key and app URL as Worker environment variables.
- [ ] Configure domain and TLS.
- [ ] Run `npm run typecheck`, `npm run build`, `npm run cf:build`, `npm run preview`, then `npm run deploy`.

## Before accepting customers
- [ ] Confirm NICTA authorisations and documented numbering rights.
- [ ] Implement rate limiting, abuse protection and security headers.
- [ ] Implement KYB/eligibility workflows.
- [ ] Implement signed payment webhooks and idempotent payment processing.
- [ ] Implement provider provisioning and signed webhook verification.
- [ ] Add immutable audit logging for privileged operations.
- [ ] Publish privacy notice, terms, cancellation and complaints process.
- [ ] Complete penetration/security review and backup/restore test.
