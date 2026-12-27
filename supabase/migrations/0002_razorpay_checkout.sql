-- BrainCells Production Razorpay Checkout Tables & Strict RLS
-- All writes and reads happen exclusively through service_role Edge Functions.
-- Zero public/client SELECT, INSERT, UPDATE, or DELETE policies are granted.

create extension if not exists pgcrypto;

create table if not exists public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  receipt text not null unique check (char_length(receipt) between 1 and 40),
  plan_tier text not null check (plan_tier in ('core', 'plus', 'pro')),
  billing_cycle text not null check (billing_cycle in ('monthly', 'annual')),
  currency text not null check (currency in ('INR', 'USD')),
  subtotal_minor integer not null check (subtotal_minor > 0),
  tax_minor integer not null default 0 check (tax_minor >= 0),
  amount_minor integer not null check (amount_minor = subtotal_minor + tax_minor),
  buyer_name text not null check (char_length(buyer_name) between 1 and 120),
  buyer_email text not null check (char_length(buyer_email) between 3 and 254),
  buyer_phone text not null check (char_length(buyer_phone) between 7 and 24),
  company_name text check (company_name is null or char_length(company_name) <= 160),
  gstin text check (gstin is null or char_length(gstin) <= 32),
  billing_address jsonb not null,
  razorpay_order_id text not null unique,
  razorpay_payment_id text,
  status text not null default 'created' check (
    status in ('created', 'paid_verified', 'captured', 'failed', 'refunded')
  ),
  status_token_hash text not null check (status_token_hash ~ '^[a-f0-9]{64}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payment_orders_razorpay_order_id
  on public.payment_orders (razorpay_order_id);

create index if not exists idx_payment_orders_buyer_email
  on public.payment_orders (buyer_email);

create table if not exists public.razorpay_webhook_events (
  event_id text primary key,
  event_type text not null,
  payload jsonb not null,
  processed_at timestamptz not null default now()
);

-- Keep updated_at accurate on updates
create or replace function public.set_payment_orders_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_payment_orders_updated_at on public.payment_orders;
create trigger trg_payment_orders_updated_at
  before update on public.payment_orders
  for each row execute function public.set_payment_orders_updated_at();

-- Strict Row-Level Security: NO policies for anon/authenticated (deny by default).
alter table public.payment_orders enable row level security;
alter table public.razorpay_webhook_events enable row level security;

revoke all on table public.payment_orders from anon, authenticated, public;
revoke all on table public.razorpay_webhook_events from anon, authenticated, public;

-- Defense-in-depth: ensure base tables from 0001 also have RLS enabled.
alter table if exists public.reserved_handles enable row level security;
alter table if exists public.organizations enable row level security;
alter table if exists public.org_members enable row level security;
alter table if exists public.subscriptions enable row level security;
