-- ============================================================================
-- Stream order changes to the customer app in real time.
-- The customer pages subscribe to Postgres changes on `orders`; without this
-- publication entry no events are emitted. Existing RLS policies still apply,
-- so each customer only receives their own orders.
-- ============================================================================

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end $$;
