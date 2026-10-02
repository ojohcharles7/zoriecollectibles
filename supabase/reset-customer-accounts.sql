-- ============================================================================
-- ZORIE COLLECTIBLES — clear customer auth accounts (ONE-OFF, DESTRUCTIVE)
--
-- Use when a customer's account exists ("User already registered") but the
-- stored password is unknown/wrong ("Invalid login credentials") and you want
-- a clean slate to re-create it.
--
-- HOW TO RUN — Supabase Dashboard → SQL Editor:
--   1. Run PART 1 on its own. It is read-only; it only lists what would go.
--   2. Sanity-check the list, then run PART 2.
--
-- This deletes rows directly from auth.users. Supabase's supported route is
-- auth.admin.deleteUser() (service_role key only); the SQL path below is the
-- practical equivalent and also cleans the app-side tables in one transaction.
--
-- WHAT IS PRESERVED:  the admin account, and every row in public.orders
-- WHAT IS LOST:       the accounts, their auth.identities / sessions, their
--                     public.user_profiles rows (saved cart + delivery
--                     address), and their public.signup_users row.
-- ============================================================================


-- ############################################################################
-- PART 1 — PREVIEW (read-only, safe to run as many times as you like)
-- ############################################################################
select
  u.id,
  u.email,
  u.created_at::date                                        as created,
  (select count(*) from public.orders o where o.user_id = u.id)       as orders,
  (select count(*) from public.user_profiles p where p.id = u.id)      as profiles,
  (select count(*) from public.signup_users s where s.email = u.email) as listed
from auth.users u
where u.email is distinct from 'ojohcharles7@gmail.com'   -- keep the admin
order by u.created_at;


-- ############################################################################
-- PART 2 — DELETE (run only after reading PART 1)
-- ############################################################################
begin;

-- Stash the victims so later statements cannot be affected by the delete.
create temporary table zc_doomed on commit drop as
select id, email
from auth.users
where email is distinct from 'ojohcharles7@gmail.com';   -- keep the admin

-- Refuse to run if the admin account is not where we expect it. Without this
-- guard a typo in the admin email would lock you out of the dashboard.
do $$
begin
  if not exists (select 1 from auth.users where email = 'ojohcharles7@gmail.com') then
    raise exception 'ABORTED: admin account otohcharles7@gmail.com not found. Fix the email above before deleting anything.';
  end if;
  if (select count(*) from zc_doomed) = 0 then
    raise notice 'Nothing to delete.';
  end if;
end $$;

-- Echo the deletion list one last time, with any orders that will be detached.
select email,
       (select count(*) from public.orders o where o.user_id = d.id) as orders_detached
from zc_doomed d
order by email;

-- 1) Detach orders. public.orders.user_id is a plain uuid with NO foreign key
--    (see migrations/20260919000000_customer_accounts.sql), so the orders
--    survive either way — but nulling it beats leaving a dangling id, and
--    keeps them claimable if that email signs up again.
update public.orders
set user_id = null
where user_id in (select id from zc_doomed);

-- 2) App-side rows. user_profiles normally cascades via
--    "references auth.users(id) on delete cascade", but it was created with
--    "create table if not exists", so delete explicitly in case the FK was
--    never actually added. signup_users has NO link to auth.users at all
--    (its id is its own gen_random_uuid()), which is why it needs this.
delete from public.user_profiles where id   in (select id from zc_doomed);
delete from public.signup_users  where email in (select email from zc_doomed);

-- 3) Sessions and identities first (both cascade, but be explicit), then the
--    accounts themselves.
delete from auth.refresh_tokens where user_id in (select id from zc_doomed);
delete from auth.sessions       where user_id in (select id from zc_doomed);
delete from auth.identities     where user_id in (select id from zc_doomed);
delete from auth.users          where id     in (select id from zc_doomed);

commit;


-- ############################################################################
-- PART 3 — VERIFY (read-only)
-- ############################################################################
-- Expect exactly one row: your admin.
select email, created_at from auth.users order by created_at;

-- Expect zero rows.
select * from public.signup_users;

-- Orders still intact, now with user_id null (guest orders).
select count(*) as orders_total,
       count(*) filter (where user_id is null) as orders_detached
from public.orders;


-- ############################################################################
-- AFTER RUNNING
-- Any browser still holding a session for a deleted account will fail its
-- next token refresh. supabase-js drops the dead session and fires
-- SIGNED_OUT, which now re-renders the account page as the sign-in form.
-- To be certain, have the customer hard-refresh (Ctrl+Shift+R) or sign out.
-- ############################################################################
