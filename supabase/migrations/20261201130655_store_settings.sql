-- ============================================================================
-- Store settings — editable from Admin → Settings
-- One singleton row (id = 1) holds delivery charges and public contact details.
-- ============================================================================

create table if not exists public.store_settings (
  id                      integer primary key default 1 check (id = 1),
  delivery_enabled        boolean not null default true,
  home_delivery_fee       integer not null default 10000,
  pickup_fee              integer not null default 4000,
  free_delivery_threshold integer not null default 50000,
  whatsapp                text not null default '2348169577178',
  phone                   text not null default '+234 816 957 7178',
  address                 text not null default 'Lagos, Nigeria',
  updated_at              timestamptz not null default now()
);

insert into public.store_settings (id)
values (1)
on conflict (id) do nothing;

alter table public.store_settings enable row level security;

-- Anyone may read (the storefront needs the contact details and fees);
-- only the owner (admin claim) can change them.
drop policy if exists "store settings public read" on public.store_settings;
drop policy if exists "store settings owner write" on public.store_settings;
create policy "store settings public read" on public.store_settings for select using (true);
create policy "store settings owner write" on public.store_settings for all
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

notify pgrst, 'reload schema';
