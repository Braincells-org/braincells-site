-- BrainCells Versioned Legal Policy Acceptance (Terms of Service & Privacy Policy)
-- Apply manually in Supabase SQL Editor on project lunozzoepfzccsyedupj after review.
-- Safe & idempotent: uses IF NOT EXISTS / CREATE OR REPLACE / ON CONFLICT.

create table if not exists public.legal_policy_versions (
  id boolean primary key default true check (id),
  terms_version text not null check (char_length(terms_version) between 4 and 40),
  privacy_version text not null check (char_length(privacy_version) between 4 and 40),
  updated_at timestamptz not null default now()
);

alter table public.legal_policy_versions enable row level security;
revoke insert, update, delete on table public.legal_policy_versions from anon, authenticated, public;

drop policy if exists "legal_policy_versions_public_read" on public.legal_policy_versions;
create policy "legal_policy_versions_public_read" on public.legal_policy_versions
  for select to anon, authenticated using (true);

insert into public.legal_policy_versions (id, terms_version, privacy_version)
values (true, '2026-12-29', '2026-12-29')
on conflict (id) do nothing;

-- Append-only audit log of user policy acceptances (no direct client writes)
create table if not exists public.legal_acceptances (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  terms_version text not null,
  privacy_version text not null,
  source text not null check (source in ('login', 'signup', 'gate')),
  accepted_at timestamptz not null default now(),
  unique (user_id, terms_version, privacy_version)
);

create index if not exists idx_legal_acceptances_user
  on public.legal_acceptances (user_id, accepted_at desc);

alter table public.legal_acceptances enable row level security;
revoke all on table public.legal_acceptances from anon, public;
revoke insert, update, delete on table public.legal_acceptances from authenticated;

drop policy if exists "legal_acceptances_owner_select" on public.legal_acceptances;
create policy "legal_acceptances_owner_select" on public.legal_acceptances
  for select to authenticated using (auth.uid() = user_id);

-- Authoritative server-side acceptance recorder (hardened search_path = '')
create or replace function public.accept_legal_policies(
  p_terms_version text,
  p_privacy_version text,
  p_source text default 'gate'
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_active public.legal_policy_versions%rowtype;
begin
  if v_uid is null then
    raise exception 'Authentication required to record policy acceptance.';
  end if;

  if p_source not in ('login', 'signup', 'gate') then
    raise exception 'Invalid acceptance source.';
  end if;

  select * into v_active
  from public.legal_policy_versions
  where id = true;

  if not found then
    raise exception 'Active legal policy versions are not configured.';
  end if;

  if p_terms_version is distinct from v_active.terms_version
     or p_privacy_version is distinct from v_active.privacy_version then
    raise exception 'Policy version is outdated. Please refresh the page and review the current Terms of Service and Privacy Policy.';
  end if;

  insert into public.legal_acceptances (
    user_id, terms_version, privacy_version, source, accepted_at
  ) values (
    v_uid, v_active.terms_version, v_active.privacy_version, p_source, pg_catalog.now()
  )
  on conflict (user_id, terms_version, privacy_version) do nothing;

  return true;
end;
$$;

revoke execute on function public.accept_legal_policies(text, text, text) from public, anon;
grant execute on function public.accept_legal_policies(text, text, text) to authenticated;

-- Convenience helper: returns true iff caller has accepted active Terms & Privacy versions
create or replace function public.has_accepted_current_legal()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_active public.legal_policy_versions%rowtype;
begin
  if v_uid is null then
    return false;
  end if;

  select * into v_active
  from public.legal_policy_versions
  where id = true;

  if not found then
    return false;
  end if;

  return exists (
    select 1
    from public.legal_acceptances la
    where la.user_id = v_uid
      and la.terms_version = v_active.terms_version
      and la.privacy_version = v_active.privacy_version
  );
end;
$$;

revoke execute on function public.has_accepted_current_legal() from public, anon;
grant execute on function public.has_accepted_current_legal() to authenticated;
