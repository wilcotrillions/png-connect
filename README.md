# PNG CONNECT

Starter specification and implementation for an authorised, long-term PNG business-number rental platform.

## Scope and safety boundaries
- Supports only numbers owned by the operator or explicitly allocated under a written wholesale/numbering agreement.
- Customer leases are long-term subscriptions, not transfers of legal ownership.
- Number search checks your own provisioned inventory; it does not probe arbitrary numbers or carrier subscriber records.
- Voice/SMS capabilities are placeholders until an authorised carrier/SIP/SMS provider contract and API credentials are configured.
- Inbound SMS is intended for ordinary business communications. Do not offer OTP harvesting, banking authentication, account recovery, or access to another person's messages.
- Do not activate a number until identity/KYB checks, eligibility, consent, and any local regulatory requirements are satisfied.

## Stack
- Next.js App Router + TypeScript
- SQLite via Prisma for local development (swap for managed PostgreSQL/D1 adapter before production)
- Server-side API routes; provider adapter interface
- Demo mode uses seeded inventory and simulated provisioning only.

## Quick start
1. Install Node.js 20.9+.
2. `npm install`
3. Copy `.env.example` to `.env`
4. `npx prisma generate && npx prisma db push && npm run seed`
5. `npm run dev`
6. Open http://localhost:3000

Demo admin credentials are intentionally not provided. Create an admin using the seed script's `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables. Change them before use.

## Production checklist
- Obtain legal advice and confirm NICTA authorisations/numbering rights and any operator/wholesale agreements.
- Integrate only the provider's documented APIs. Keep API secrets server-side.
- Implement verified identity/KYB, sanctions/fraud screening as legally required, MFA, audit logs, rate limits, payment webhooks, data retention and incident response.
- Add a real voice/SMS provider adapter and signed webhook verification.
- Complete security review, privacy notice, terms, customer support and disaster recovery before accepting customers.

## Provider adapter
`src/lib/provider.ts` defines the integration boundary. `DemoProvider` is deliberately non-production and never sends or receives real telecom traffic. Implement a provider only after you have a signed agreement and API documentation.
