# Supabase setup

1. Create a Supabase project and store its database password securely.
2. In Project Settings > API, copy the Project URL and publishable/anon key into `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Run `supabase/migrations/202612030001_auth_profiles_roles_and_inventory.sql` in Supabase SQL Editor on a fresh project.
4. In Authentication > URL Configuration, set Site URL to `http://localhost:3000` and allow `http://localhost:3000/auth/callback`. Add the exact production HTTPS callback before launch.
5. Enable email signups and require email confirmation. Configure custom SMTP before production; test confirmation and password-reset emails.
6. Bootstrap the first verified admin using `docs/ADMIN-BOOTSTRAP.md`.
7. Test signup, email confirmation, login, logout, password reset, customer denial from `/admin`, and admin MFA enrollment.

Do not run the migration against a populated production database without reviewing the schema and taking a backup. Never expose a database password or service-role key in a `NEXT_PUBLIC_` variable.
