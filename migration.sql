-- Apply to a fresh Supabase PostgreSQL project. Supabase Auth owns credentials/sessions.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
DO $$ BEGIN CREATE TYPE public.number_status AS ENUM ('AVAILABLE','RESERVED','LEASED','SUSPENDED','RETIRED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.lease_status AS ENUM ('PENDING_REVIEW','PENDING_PAYMENT','PROVISIONING','ACTIVE','SUSPENDED','EXPIRED','CANCELLED','REJECTED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.verification_status AS ENUM ('NOT_STARTED','PENDING','APPROVED','REJECTED','REQUIRES_INFORMATION'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS public.profiles(
 id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 full_name TEXT NOT NULL DEFAULT '', business_name TEXT, business_registration_number TEXT,
 country_code CHAR(2) NOT NULL DEFAULT 'PG', contact_phone TEXT,
 verification_status public.verification_status NOT NULL DEFAULT 'NOT_STARTED',
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Staff roles are not user-editable and are never read from raw_user_meta_data.
CREATE TABLE IF NOT EXISTS public.user_roles(
 user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 role TEXT NOT NULL CHECK(role IN ('CUSTOMER','SUPPORT','COMPLIANCE','ADMIN')) DEFAULT 'CUSTOMER',
 is_active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS public.phone_numbers(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), e164 TEXT NOT NULL UNIQUE CHECK(e164 ~ '^\+675[0-9]{8}$'),
 display_label TEXT, status public.number_status NOT NULL DEFAULT 'AVAILABLE', is_public BOOLEAN NOT NULL DEFAULT FALSE,
 provider_name TEXT NOT NULL, provider_number_ref TEXT NOT NULL, allocation_evidence_ref TEXT NOT NULL,
 allocation_verified_at TIMESTAMPTZ, monthly_price_minor BIGINT NOT NULL CHECK(monthly_price_minor>=0),
 currency CHAR(3) NOT NULL DEFAULT 'PGK', notes TEXT, created_by UUID REFERENCES auth.users(id),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS phone_numbers_public_search_idx ON public.phone_numbers(e164) WHERE is_public=TRUE AND status='AVAILABLE';
CREATE TABLE IF NOT EXISTS public.leases(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), customer_id UUID NOT NULL REFERENCES auth.users(id),
 phone_number_id UUID NOT NULL REFERENCES public.phone_numbers(id), status public.lease_status NOT NULL DEFAULT 'PENDING_REVIEW',
 start_at TIMESTAMPTZ, end_at TIMESTAMPTZ, renewal_due_at TIMESTAMPTZ,
 monthly_price_minor BIGINT NOT NULL CHECK(monthly_price_minor>=0), currency CHAR(3) NOT NULL DEFAULT 'PGK',
 terms_version TEXT NOT NULL, customer_accepted_at TIMESTAMPTZ, provider_lease_ref TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 CHECK(end_at IS NULL OR start_at IS NULL OR end_at>start_at)
);
CREATE UNIQUE INDEX IF NOT EXISTS one_live_lease_per_number ON public.leases(phone_number_id) WHERE status IN ('PENDING_PAYMENT','PROVISIONING','ACTIVE','SUSPENDED');
CREATE INDEX IF NOT EXISTS leases_customer_idx ON public.leases(customer_id,created_at DESC);
CREATE TABLE IF NOT EXISTS public.payments(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), lease_id UUID NOT NULL REFERENCES public.leases(id),
 provider TEXT NOT NULL, provider_payment_ref TEXT, amount_minor BIGINT NOT NULL CHECK(amount_minor>=0),
 currency CHAR(3) NOT NULL DEFAULT 'PGK', status TEXT NOT NULL CHECK(status IN ('PENDING','SUCCEEDED','FAILED','REFUNDED')),
 webhook_event_id TEXT UNIQUE, confirmed_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS public.audit_events(
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, actor_user_id UUID REFERENCES auth.users(id),
 action TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT NOT NULL, request_id TEXT, ip_hash TEXT,
 metadata JSONB NOT NULL DEFAULT '{}'::jsonb, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS audit_events_entity_idx ON public.audit_events(entity_type,entity_id,created_at DESC);

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
BEGIN
 INSERT INTO public.profiles(id,full_name) VALUES(NEW.id,COALESCE(NEW.raw_user_meta_data->>'full_name','')) ON CONFLICT(id) DO NOTHING;
 INSERT INTO public.user_roles(user_id,role,is_active) VALUES(NEW.id,'CUSTOMER',TRUE) ON CONFLICT(user_id) DO NOTHING;
 RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS on_auth_user_created_png_connect ON auth.users;
CREATE TRIGGER on_auth_user_created_png_connect AFTER INSERT ON auth.users FOR EACH ROW EXECUTE PROCEDURE public.handle_new_auth_user();
INSERT INTO public.profiles(id,full_name) SELECT id,COALESCE(raw_user_meta_data->>'full_name','') FROM auth.users ON CONFLICT(id) DO NOTHING;
INSERT INTO public.user_roles(user_id,role,is_active) SELECT id,'CUSTOMER',TRUE FROM auth.users ON CONFLICT(user_id) DO NOTHING;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.phone_numbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
CREATE POLICY "Users can read own profile" ON public.profiles FOR SELECT TO authenticated USING((SELECT auth.uid())=id);
DROP POLICY IF EXISTS "Users can update own business profile" ON public.profiles;
CREATE POLICY "Users can update own business profile" ON public.profiles FOR UPDATE TO authenticated USING((SELECT auth.uid())=id) WITH CHECK((SELECT auth.uid())=id);
DROP POLICY IF EXISTS "Users can read own role" ON public.user_roles;
CREATE POLICY "Users can read own role" ON public.user_roles FOR SELECT TO authenticated USING((SELECT auth.uid())=user_id);
DROP POLICY IF EXISTS "Public can search listed available inventory" ON public.phone_numbers;
CREATE POLICY "Public can search listed available inventory" ON public.phone_numbers FOR SELECT TO anon,authenticated USING(is_public=TRUE AND status='AVAILABLE');
DROP POLICY IF EXISTS "Customers can read their leased number" ON public.phone_numbers;
CREATE POLICY "Customers can read their leased number" ON public.phone_numbers FOR SELECT TO authenticated USING(
  EXISTS (SELECT 1 FROM public.leases l WHERE l.phone_number_id=phone_numbers.id AND l.customer_id=(SELECT auth.uid()))
);
DROP POLICY IF EXISTS "Customers can read own leases" ON public.leases;
CREATE POLICY "Customers can read own leases" ON public.leases FOR SELECT TO authenticated USING((SELECT auth.uid())=customer_id);
DROP POLICY IF EXISTS "Customers can read payments for own leases" ON public.payments;
CREATE POLICY "Customers can read payments for own leases" ON public.payments FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.leases l WHERE l.id=lease_id AND l.customer_id=(SELECT auth.uid())));

REVOKE ALL ON public.user_roles FROM anon,authenticated;
GRANT SELECT(user_id,role,is_active) ON public.user_roles TO authenticated;
REVOKE INSERT,DELETE,UPDATE ON public.profiles FROM anon,authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE(full_name,business_name,business_registration_number,contact_phone) ON public.profiles TO authenticated;
REVOKE ALL ON public.phone_numbers FROM anon,authenticated;
GRANT SELECT(id,e164,display_label,monthly_price_minor,currency) ON public.phone_numbers TO anon,authenticated;
REVOKE ALL ON public.leases,public.payments FROM anon,authenticated;
GRANT SELECT(id,customer_id,phone_number_id,status,start_at,end_at,renewal_due_at,monthly_price_minor,currency,terms_version,customer_accepted_at,created_at,updated_at) ON public.leases TO authenticated;
GRANT SELECT(id,lease_id,amount_minor,currency,status,confirmed_at,created_at) ON public.payments TO authenticated;
REVOKE ALL ON public.audit_events FROM anon,authenticated;
-- Bootstrap the first ADMIN manually only after verifying the email. See docs/ADMIN-BOOTSTRAP.md.
