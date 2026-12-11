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

4. The current source bundle does not include an `/admin` route or staff control panel. The role record is prepared for a future admin implementation.
5. The MFA enrollment component is present but is not wired to an admin route. Do not treat role bootstrap alone as production admin access.
6. Keep separate individual administrator accounts; never share credentials.

Only a trusted project owner should run the SQL. Never expose the Supabase service-role key in browser code or add public admin registration.
