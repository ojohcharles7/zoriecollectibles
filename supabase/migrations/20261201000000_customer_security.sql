-- ============================================================================
-- ZORIE COLLECTIBLES — customer_security
-- Stores the security question/answer used to reset a customer's PIN.
-- Answers are salted hashes, never plaintext. RLS is enabled with no policies,
-- so only the service-role client (server-side) can read or write this table.
-- ============================================================================

create table if not exists public.customer_security (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  phone        text unique not null,
  question_key text not null check (question_key in ('mother_maiden_name', 'primary_school')),
  answer_hash  text not null,
  answer_salt  text not null,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

create index if not exists customer_security_phone_idx on public.customer_security (phone);

alter table public.customer_security enable row level security;
