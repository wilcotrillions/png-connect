# PNG CONNECT deployment checklist

## Required before deployment
- [ ] Confirm Cloudflare account and Workers access.
- [ ] Provision a managed PostgreSQL database.
- [ ] Create Hyperdrive and set its ID in `wrangler.jsonc`.
- [ ] Apply SQL migration from a secure administrative environment.
- [ ] Configure domain and TLS.
- [ ] Add production secrets; never commit credentials.
- [ ] Run `npm run typecheck` and `npm run preview`.

## Required before accepting customers
- [ ] Confirm NICTA authorisations and documented numbering rights.
- [ ] Implement production authentication, email verification, MFA and RBAC.
- [ ] Implement verified identity/KYB and eligibility workflows.
- [ ] Implement signed payment webhooks and idempotent payment processing.
- [ ] Implement provider provisioning with signed webhook verification.
- [ ] Add immutable audit logging, rate limits and abuse reporting.
- [ ] Publish privacy notice, terms, lease cancellation and complaints process.
- [ ] Complete penetration/security review and backup/restore test.
