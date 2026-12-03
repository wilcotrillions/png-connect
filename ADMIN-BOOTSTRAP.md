# Bootstrap the first PNG CONNECT administrator

1. Register normally at `/register`.
2. Confirm the email in the Supabase Auth dashboard.
3. In Supabase SQL Editor, replace the email and run:

```sql
insert into public.user_roles(user_id,role,is_active)
select id,'ADMIN',true from auth.users
where lower(email)=lower('admin@example.com')
on conflict(user_id) do update set role='ADMIN',is_active=true,updated_at=now();
```

4. Sign in at `/login` and visit `/admin`.
5. Enrol an authenticator app and verify its six-digit code. Admin access requires Supabase Auth assurance level `aal2`.
6. Keep separate individual administrator accounts; never share credentials.

Only a trusted project owner should run the SQL. Never expose the Supabase service-role key in browser code or add public admin registration.
