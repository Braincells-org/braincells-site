-- BrainCells Cluster 01, Course Catalog, Portfolio Submissions & Verified Certificates

create table if not exists public.course_catalog (
  slug text primary key check (char_length(slug) between 1 and 80),
  title text not null check (char_length(title) between 2 and 140),
  duration_label text not null check (char_length(duration_label) between 2 and 40),
  lesson_count integer not null check (lesson_count > 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.course_catalog enable row level security;
revoke insert, update, delete on table public.course_catalog from anon, authenticated, public;

drop policy if exists "course_catalog_public_read" on public.course_catalog;
create policy "course_catalog_public_read" on public.course_catalog
  for select to anon, authenticated using (active = true);

insert into public.course_catalog (slug, title, duration_label, lesson_count, active)
values
  ('kestrel-architecture', 'Inside Kestrel-126M', '15 min', 5, true),
  ('postgres-rls', 'Multi-Tenant Entitlements with Postgres RLS', '15 min', 4, true),
  ('razorpay-checkout', 'Production Checkout & Webhook Verification', '1 hr 30 min', 4, true),
  ('build-ship-portfolio', 'Build and Ship Your Portfolio in Under a Day', '1 hr 30 min', 4, true)
on conflict (slug) do update
  set title = excluded.title,
      duration_label = excluded.duration_label,
      lesson_count = excluded.lesson_count,
      active = excluded.active;

-- Per-module checkpoint checklist (synced for signed-in learners)
create table if not exists public.course_checkpoints (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null check (char_length(course_slug) between 1 and 80),
  module_slug text not null check (char_length(module_slug) between 1 and 80),
  checkpoint_id text not null check (char_length(checkpoint_id) between 1 and 80),
  checked boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (user_id, course_slug, module_slug, checkpoint_id)
);

alter table public.course_checkpoints enable row level security;
revoke all on table public.course_checkpoints from anon, public;

drop policy if exists "course_checkpoints_owner_select" on public.course_checkpoints;
create policy "course_checkpoints_owner_select" on public.course_checkpoints
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "course_checkpoints_owner_insert" on public.course_checkpoints;
create policy "course_checkpoints_owner_insert" on public.course_checkpoints
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "course_checkpoints_owner_update" on public.course_checkpoints;
create policy "course_checkpoints_owner_update" on public.course_checkpoints
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "course_checkpoints_owner_delete" on public.course_checkpoints;
create policy "course_checkpoints_owner_delete" on public.course_checkpoints
  for delete to authenticated using (auth.uid() = user_id);

-- Cluster 01 student live portfolio submissions
create table if not exists public.portfolio_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null default 'build-ship-portfolio' references public.course_catalog(slug),
  live_url text not null check (char_length(live_url) between 8 and 300 and live_url ~ '^https?://'),
  repo_url text check (repo_url is null or repo_url = '' or (char_length(repo_url) between 8 and 300 and repo_url ~ '^https?://')),
  notes text not null default '' check (char_length(notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, course_slug)
);

create or replace function public.set_portfolio_submissions_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_portfolio_submissions_updated_at on public.portfolio_submissions;
create trigger trg_portfolio_submissions_updated_at
  before update on public.portfolio_submissions
  for each row execute function public.set_portfolio_submissions_updated_at();

revoke execute on function public.set_portfolio_submissions_updated_at() from anon, authenticated, public;

alter table public.portfolio_submissions enable row level security;
revoke all on table public.portfolio_submissions from anon, public;

drop policy if exists "portfolio_submissions_owner_select" on public.portfolio_submissions;
create policy "portfolio_submissions_owner_select" on public.portfolio_submissions
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "portfolio_submissions_owner_insert" on public.portfolio_submissions;
create policy "portfolio_submissions_owner_insert" on public.portfolio_submissions
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "portfolio_submissions_owner_update" on public.portfolio_submissions;
create policy "portfolio_submissions_owner_update" on public.portfolio_submissions
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "portfolio_submissions_owner_delete" on public.portfolio_submissions;
create policy "portfolio_submissions_owner_delete" on public.portfolio_submissions
  for delete to authenticated using (auth.uid() = user_id);

-- Issued course certificates (immutable once issued; written exclusively by RPC)
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_code text not null unique check (certificate_code ~ '^BC-[0-9]{4}-[A-F0-9]{8}$'),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null references public.course_catalog(slug),
  course_title text not null,
  course_duration text not null,
  recipient_name text not null check (char_length(trim(recipient_name)) between 2 and 100),
  issued_at timestamptz not null default now(),
  unique (user_id, course_slug)
);

create index if not exists idx_certificates_user on public.certificates (user_id);

alter table public.certificates enable row level security;
revoke all on table public.certificates from anon, public;
revoke insert, update, delete on table public.certificates from authenticated;

drop policy if exists "certificates_owner_select" on public.certificates;
create policy "certificates_owner_select" on public.certificates
  for select to authenticated using (auth.uid() = user_id);

-- Server-verified certificate issuance (blocks incomplete courses)
create or replace function public.issue_certificate(
  p_course_slug text,
  p_recipient_name text
)
returns table (
  certificate_code text,
  recipient_name text,
  course_slug text,
  course_title text,
  course_duration text,
  issued_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_name text := regexp_replace(trim(coalesce(p_recipient_name, '')), '\s+', ' ', 'g');
  v_catalog public.course_catalog%rowtype;
  v_done integer;
  v_existing public.certificates%rowtype;
  v_code text;
  v_year text := to_char(now() at time zone 'UTC', 'YYYY');
  v_attempt integer := 0;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  select * into v_existing
  from public.certificates c
  where c.user_id = v_uid and c.course_slug = p_course_slug;

  if found then
    return query
    select v_existing.certificate_code, v_existing.recipient_name, v_existing.course_slug,
           v_existing.course_title, v_existing.course_duration, v_existing.issued_at;
    return;
  end if;

  if char_length(v_name) < 2 or char_length(v_name) > 100 then
    raise exception 'Enter a valid full name (2 to 100 characters).';
  end if;

  select * into v_catalog
  from public.course_catalog cc
  where cc.slug = p_course_slug and cc.active = true;

  if not found then
    raise exception 'Course not found.';
  end if;

  select count(distinct cp.lesson_slug) into v_done
  from public.course_progress cp
  where cp.user_id = v_uid
    and cp.course_slug = p_course_slug
    and cp.completed = true;

  if v_done < v_catalog.lesson_count then
    raise exception 'Complete all % lessons before claiming your certificate (% of % done).',
      v_catalog.lesson_count, v_done, v_catalog.lesson_count;
  end if;

  loop
    v_attempt := v_attempt + 1;
    v_code := 'BC-' || v_year || '-' || upper(
      substr(
        encode(
          sha256((gen_random_uuid()::text || v_uid::text || clock_timestamp()::text || v_attempt::text)::bytea),
          'hex'
        ),
        1, 8
      )
    );
    begin
      insert into public.certificates (
        certificate_code, user_id, course_slug, course_title, course_duration, recipient_name
      ) values (
        v_code, v_uid, v_catalog.slug, v_catalog.title, v_catalog.duration_label, v_name
      )
      returning * into v_existing;
      exit;
    exception when unique_violation then
      if v_attempt >= 5 then
        raise exception 'Could not allocate a unique certificate code. Please try again.';
      end if;
    end;
  end loop;

  return query
  select v_existing.certificate_code, v_existing.recipient_name, v_existing.course_slug,
         v_existing.course_title, v_existing.course_duration, v_existing.issued_at;
end;
$$;

revoke execute on function public.issue_certificate(text, text) from anon, public;
grant execute on function public.issue_certificate(text, text) to authenticated;

-- Public exact-match certificate verification (no user_id/email exposed, no enumeration)
create or replace function public.verify_certificate(p_code text)
returns table (
  certificate_code text,
  recipient_name text,
  course_slug text,
  course_title text,
  course_duration text,
  issued_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text := upper(trim(coalesce(p_code, '')));
begin
  if v_code !~ '^BC-[0-9]{4}-[A-F0-9]{8}$' then
    return;
  end if;

  return query
  select c.certificate_code, c.recipient_name, c.course_slug,
         c.course_title, c.course_duration, c.issued_at
  from public.certificates c
  where c.certificate_code = v_code
  limit 1;
end;
$$;

revoke execute on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;
