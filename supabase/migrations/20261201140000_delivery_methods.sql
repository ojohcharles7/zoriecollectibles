-- ============================================================================
-- Editable delivery methods — managed from Admin → Settings
-- Each store_settings row keeps an ordered list of
-- { label, fee, enabled } so the owner can add, rename, remove and reprice
-- delivery options without a code change. Fees are read at checkout.
-- ============================================================================

alter table public.store_settings
  add column if not exists delivery_methods jsonb not null
  default '[
    {"label": "Home Delivery", "fee": 10000, "enabled": true},
    {"label": "Pickup — Aba", "fee": 4000, "enabled": true},
    {"label": "Pickup — Abuja", "fee": 6000, "enabled": true},
    {"label": "Pickup — Asaba", "fee": 5000, "enabled": true},
    {"label": "Pickup — Enugu", "fee": 5000, "enabled": true},
    {"label": "Pickup — Lagos", "fee": 6000, "enabled": true},
    {"label": "Pickup — Owerri", "fee": 4000, "enabled": true},
    {"label": "Pickup — Port Harcourt", "fee": 5000, "enabled": true}
  ]'::jsonb;

-- Safety net for rows created while the column was still nullable.
update public.store_settings
set delivery_methods = '[
  {"label": "Home Delivery", "fee": 10000, "enabled": true},
  {"label": "Pickup — Aba", "fee": 4000, "enabled": true},
  {"label": "Pickup — Abuja", "fee": 6000, "enabled": true},
  {"label": "Pickup — Asaba", "fee": 5000, "enabled": true},
  {"label": "Pickup — Enugu", "fee": 5000, "enabled": true},
  {"label": "Pickup — Lagos", "fee": 6000, "enabled": true},
  {"label": "Pickup — Owerri", "fee": 4000, "enabled": true},
  {"label": "Pickup — Port Harcourt", "fee": 5000, "enabled": true}
]'::jsonb
where delivery_methods is null;

notify pgrst, 'reload schema';
