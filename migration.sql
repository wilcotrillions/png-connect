-- PNG CONNECT PostgreSQL foundation. Apply only to a newly created database.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE user_role AS ENUM ('CUSTOMER', 'SUPPORT', 'COMPLIANCE', 'ADMIN');
CREATE TYPE number_status AS ENUM ('AVAILABLE', 'RESERVED', 'LEASED', 'SUSPENDED', 'RETIRED');
CREATE TYPE lease_status AS ENUM ('PENDING_REVIEW', 'PENDING_PAYMENT', 'PROVISIONING', 'ACTIVE', 'SUSPENDED', 'EXPIRED', 'CANCELLED', 'REJECTED');
CREATE TYPE verification_status AS ENUM ('NOT_STARTED', 'PENDING', 'APPROVED', 'REJECTED', 'REQUIRES_INFORMATION');

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'CUSTOMER',
  email_verified_at TIMESTAMPTZ,
  mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE customer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  business_name TEXT,
  business_registration_number TEXT,
  country_code CHAR(2) NOT NULL DEFAULT 'PG',
  contact_phone TEXT,
  verification_status verification_status NOT NULL DEFAULT 'NOT_STARTED',
  verification_provider_ref TEXT,
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE phone_numbers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  e164 TEXT NOT NULL UNIQUE CHECK (e164 ~ '^\+675[0-9]{8}$'),
  display_label TEXT,
  status number_status NOT NULL DEFAULT 'AVAILABLE',
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  provider_name TEXT NOT NULL,
  provider_number_ref TEXT NOT NULL,
  allocation_evidence_ref TEXT NOT NULL,
  allocation_verified_at TIMESTAMPTZ,
  monthly_price_minor BIGINT NOT NULL CHECK (monthly_price_minor >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'PGK',
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX phone_numbers_public_search_idx ON phone_numbers (e164) WHERE is_public = TRUE AND status = 'AVAILABLE';

CREATE TABLE leases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES users(id),
  phone_number_id UUID NOT NULL REFERENCES phone_numbers(id),
  status lease_status NOT NULL DEFAULT 'PENDING_REVIEW',
  start_at TIMESTAMPTZ,
  end_at TIMESTAMPTZ,
  renewal_due_at TIMESTAMPTZ,
  monthly_price_minor BIGINT NOT NULL CHECK (monthly_price_minor >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'PGK',
  terms_version TEXT NOT NULL,
  customer_accepted_at TIMESTAMPTZ,
  provider_lease_ref TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_at IS NULL OR start_at IS NULL OR end_at > start_at)
);
CREATE UNIQUE INDEX one_live_lease_per_number ON leases(phone_number_id) WHERE status IN ('PENDING_PAYMENT','PROVISIONING','ACTIVE','SUSPENDED');
CREATE INDEX leases_customer_idx ON leases(customer_id, created_at DESC);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lease_id UUID NOT NULL REFERENCES leases(id),
  provider TEXT NOT NULL,
  provider_payment_ref TEXT,
  amount_minor BIGINT NOT NULL CHECK (amount_minor >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'PGK',
  status TEXT NOT NULL CHECK (status IN ('PENDING','SUCCEEDED','FAILED','REFUNDED')),
  webhook_event_id TEXT UNIQUE,
  confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE audit_events (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_user_id UUID REFERENCES users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  request_id TEXT,
  ip_hash TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX audit_events_entity_idx ON audit_events(entity_type, entity_id, created_at DESC);

CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ
);
CREATE INDEX sessions_expiry_idx ON sessions(expires_at);

-- Do not insert public inventory until ownership/allocation evidence is reviewed.
