# PNG CONNECT — Product specification

## Product
A long-term leasing portal for real PNG (+675) business numbers, backed by inventory owned by PNG CONNECT or allocated under a documented authorised wholesale agreement.

## Roles
- Visitor: search authorised public inventory.
- Customer: complete identity/business checks, request lease, pay, renew, manage assigned services.
- Support: view permitted customer/lease records and resolve tickets.
- Admin: manage inventory, eligibility, pricing, lease state, provider reconciliation and audit records.
- Compliance operator: review verification and number-use eligibility.

## Main workflows
1. Admin imports numbers only with evidence of ownership/allocation rights and provider reference.
2. Visitor searches an exact number. Search is limited to PNG CONNECT's authorised inventory.
3. Customer creates an account and submits required identity/business information through a secure verification provider.
4. Eligibility and service terms are accepted; payment is confirmed by signed payment webhook.
5. Provider provisions the number to the verified customer. Lease becomes ACTIVE only after provider confirmation.
6. Customer manages renewals and approved business voice/SMS services.
7. On expiry/cancellation, provider releases or suspends the number according to contract and applicable rules.

## Non-functional requirements
- TLS, secure cookies, CSRF protections, rate limiting, MFA for admins, least-privilege RBAC.
- Encryption at rest for sensitive identity data; minimise collection and retention.
- Signed and replay-protected provider/payment webhooks.
- Immutable audit trail for inventory changes, customer review, provisioning and lease actions.
- Number search must not reveal subscriber identity or whether a number is currently assigned outside PNG CONNECT.
- Inbound message access restricted to verified leaseholder, with abuse reporting and retention limits.
- Explicitly prohibit OTP interception, bank/financial authentication, account recovery and access to messages belonging to another person.
- Privacy notice, terms, complaint process, incident response and backup/restore procedures.

## API outline
- GET `/api/numbers/search?number=+675XXXXXXXX`
- POST `/api/customers` — create customer application (to implement)
- POST `/api/leases` — request a lease (to implement; requires verified customer and available inventory)
- POST `/api/provider/webhook` — signed provider events (to implement)
- POST `/api/payments/webhook` — signed payment events (to implement)
- GET `/api/me/leases` — authenticated customer's leases (to implement)
- Admin inventory/customer/lease endpoints — authenticated RBAC only (to implement)

## Explicitly not implemented
Live carrier integration, real payment processing, identity verification, voice routing, SMS delivery/inbox, automatic renewals, production authentication, admin mutation endpoints. These require contracts, provider documentation, compliance review and security implementation.
