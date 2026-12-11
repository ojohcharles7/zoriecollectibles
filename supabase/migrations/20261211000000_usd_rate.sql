-- ============================================================================
-- USD reference rate — editable from Admin → Settings
-- The storefront keeps charging in Naira; this rate only powers the
-- approximate US-dollar equivalent shown to international visitors.
-- Stored as Naira per 1 US dollar (e.g. 1600).
-- ============================================================================

alter table public.store_settings
  add column if not exists usd_rate numeric(12,2) not null default 1600;

update public.store_settings
set usd_rate = 1600
where usd_rate is null or usd_rate <= 0;

notify pgrst, 'reload schema';
