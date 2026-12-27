-- BrainCells Platform Schema & Strict RLS Policies
create extension if not exists pgcrypto;

create or replace function public.tier_rank(t text) returns integer language sql immutable as $$
  select case lower(coalesce(t, 'free'))
    when 'enterprise' then 4 when 'pro' then 3 when 'plus' then 2 when 'core' then 1 else 0
  end;
$$;

create table if not exists public.reserved_handles (handle text primary key);
insert into public.reserved_handles (handle) values
  ('admin'),('api'),('dashboard'),('support'),('billing'),('org'),('u'),
  ('braincells'),('kestrel'),('cliance'),('nexora'),('owl'),('security'),
  ('status'),('docs'),('pricing'),('research'),('legal'),('login'),('signup')
on conflict do nothing;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  handle text unique not null check (handle ~ '^[a-z0-9][a-z0-9_-]{2,29}$'),
  display_name text not null,
  role_title text default 'Builder',
  bio text default '',
  badges text[] not null default '{}'::text[],
  plan_tier text not null default 'free' check (plan_tier in ('free','core','plus','pro','enterprise')),
  visibility_flags jsonb not null default '{"public":true,"bio":true,"links":true,"badges":true}'::jsonb,
  deletion_requested_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  reduced_motion boolean not null default false,
  accent_color text not null default '#2563EB',
  font_pairing text not null default 'jakarta-mono',
  density text not null default 'comfortable' check (density in ('comfortable','compact')),
  pinned_apps jsonb not null default '["cliance","nexora","owl","kestrel"]'::jsonb,
  currency text not null default 'INR' check (currency in ('INR','USD'))
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  gstin_vat text,
  plan_tier text not null default 'free' check (plan_tier in ('free','core','plus','pro','enterprise'))
);

create table if not exists public.org_members (
  org_id uuid references public.organizations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','admin','developer','viewer')),
  primary key (org_id, user_id)
);

create or replace function public.has_tier(uid uuid, required text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p where p.id = uid and public.tier_rank(p.plan_tier) >= public.tier_rank(required)
  ) or exists (
    select 1 from public.org_members m join public.organizations o on o.id = m.org_id
    where m.user_id = uid and public.tier_rank(o.plan_tier) >= public.tier_rank(required)
  );
$$;

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  plan_tier text not null,
  billing_cycle text not null check (billing_cycle in ('monthly','annual')),
  currency text not null check (currency in ('INR','USD')),
  unit_amount_minor integer not null,
  status text not null,
  provider text not null check (provider in ('waitlist','razorpay','dodo'))
);

create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  key_prefix text not null,
  key_hash text not null unique check (key_hash ~ '^[a-f0-9]{64}$'),
  scopes text[] not null default '{"kestrel:read"}'::text[],
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  subject text not null,
  category text not null,
  message text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.api_keys enable row level security;
alter table public.support_tickets enable row level security;

create policy "profiles_owner_read" on public.profiles for select using (auth.uid() = id or coalesce((visibility_flags->>'public')::boolean, false));
create policy "prefs_owner_update" on public.user_preferences for update using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and (accent_color = '#2563EB' or public.has_tier(auth.uid(), 'core'))
    and (density = 'comfortable' or public.has_tier(auth.uid(), 'plus'))
    and (font_pairing = 'jakarta-mono' or public.has_tier(auth.uid(), 'pro'))
  );
create policy "api_keys_owner_read" on public.api_keys for select using (auth.uid() = owner_user_id);
create policy "tickets_owner_read" on public.support_tickets for select using (auth.uid() = user_id);
