-- ============================================================================
-- Next.js rebuild — cutover RLS changes
-- RUN THIS ONLY AFTER the new Next.js app is serving production traffic.
-- These changes tighten writes used by the OLD app, so applying them earlier
-- would break the old site's checkout/newsletter forms.
-- ============================================================================

-- Orders INSERT: require an authenticated owner. The new checkout always sets
-- user_id = auth.uid(), so anonymous/fake inserts are no longer accepted.
drop policy if exists "orders customer insert" on public.orders;
create policy "orders customer insert" on public.orders for insert
  with check (auth.uid() is not null and auth.uid() = user_id);

-- Subscribers are now written only by the server with the service role.
-- The new /api/newsletter/subscribe route uses the service role, so this is
-- safe once the new app is live.
drop policy if exists "subscribers public insert" on public.subscribers;

-- Optional: validate the status constraint added in the previous migration.
-- This scans existing rows. If old rows contain an unexpected status it will
-- fail — inspect and correct those rows first.
-- alter table public.orders validate constraint orders_status_check;

notify pgrst, 'reload schema';
