-- ============================================================================
-- Next.js rebuild — additive hardening (safe to run BEFORE cutover)
-- No policy changes and no destructive statements here.
-- The live (old) site keeps working while this is applied.
-- ============================================================================

-- Orders: constrain status for NEW writes. NOT VALID means existing rows are
-- not scanned, so this cannot fail on legacy data or lock the table for long.
-- New inserts/updates are still checked.
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders
  add constraint orders_status_check check (
    status in (
      'Awaiting Payment',
      'Verifying Your Payment',
      'Payment Received',
      'Being Handcrafted',
      'On Its Way',
      'Delivered',
      'Cancelled'
    )
  ) not valid;

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);

-- Products: track edits.
alter table public.products add column if not exists updated_at timestamptz default now();

-- Payments ledger (used when Paystack/webhooks are enabled; service-role only).
create table if not exists public.payments (
  id          uuid primary key default gen_random_uuid(),
  provider    text not null default 'opay',
  reference   text not null unique,
  order_id    text,
  amount      integer not null default 0,
  status      text not null default 'pending',
  created_at  timestamptz default now()
);

create index if not exists payments_order_id_idx on public.payments (order_id);
alter table public.payments enable row level security;

drop policy if exists "payments admin read" on public.payments;
create policy "payments admin read" on public.payments for select
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Make the API schema cache pick up the changes.
notify pgrst, 'reload schema';
