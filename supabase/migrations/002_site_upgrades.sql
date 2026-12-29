-- BrainCells Phase 1–3 Site Upgrades Migration
-- Apply manually in Supabase SQL Editor on project lunozzoepfzccsyedupj after review.
-- Safe & idempotent: uses IF NOT EXISTS / CREATE OR REPLACE / ON CONFLICT.

-- 1. Reconcile razorpay-checkout duration_label to match actual lesson length (~15 min)
update public.course_catalog
set duration_label = '15 min'
where slug = 'razorpay-checkout';

-- 2. Extend user_preferences for real persisted preferences (no accent_color UI controls)
alter table public.user_preferences
  add column if not exists default_docs_lang text not null default 'curl'
    check (default_docs_lang in ('curl', 'js', 'python')),
  add column if not exists timezone text not null default 'Asia/Kolkata'
    check (char_length(timezone) between 1 and 80),
  add column if not exists profile_visibility text not null default 'public'
    check (profile_visibility in ('public', 'unlisted', 'private')),
  add column if not exists checklist_dismissed boolean not null default false;

-- Allow owner to persist safe profile metadata & support ticket route metadata
alter table public.support_tickets
  add column if not exists metadata jsonb not null default '{}'::jsonb;

-- 3. Real account deletion request queue (pending manual review — never faked in memory)
create table if not exists public.account_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reason text not null default '' check (char_length(reason) <= 500),
  status text not null default 'pending' check (status in ('pending', 'cancelled', 'completed')),
  requested_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_deletion_requests_user
  on public.account_deletion_requests (user_id, status);

alter table public.account_deletion_requests enable row level security;
revoke all on table public.account_deletion_requests from anon, public;

drop policy if exists "deletion_requests_owner_select" on public.account_deletion_requests;
create policy "deletion_requests_owner_select" on public.account_deletion_requests
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "deletion_requests_owner_insert" on public.account_deletion_requests;
create policy "deletion_requests_owner_insert" on public.account_deletion_requests
  for insert to authenticated with check (auth.uid() = user_id and status = 'pending');

drop policy if exists "deletion_requests_owner_cancel" on public.account_deletion_requests;
create policy "deletion_requests_owner_cancel" on public.account_deletion_requests
  for update to authenticated
  using (auth.uid() = user_id and status = 'pending')
  with check (auth.uid() = user_id and status = 'cancelled');

-- 4. Capstone / Student Showcase submissions (opt-in + manual admin approval required for public listing)
create table if not exists public.course_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null references public.course_catalog(slug),
  display_name text not null default '' check (char_length(display_name) <= 100),
  handle text not null default '' check (char_length(handle) <= 40),
  live_url text not null check (char_length(live_url) between 8 and 300 and live_url ~ '^https?://'),
  repo_url text check (repo_url is null or repo_url = '' or (char_length(repo_url) between 8 and 300 and repo_url ~ '^https?://')),
  notes text not null default '' check (char_length(notes) <= 1000),
  showcase_opt_in boolean not null default false,
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, course_slug)
);

-- Guard approved flag from client self-approval
create or replace function public.prevent_submission_self_approval()
returns trigger language plpgsql set search_path = public as $$
begin
  if current_user not in ('postgres', 'service_role', 'supabase_admin')
     and coalesce(auth.role(), '') <> 'service_role' then
    if tg_op = 'INSERT' then
      new.approved := false;
    else
      new.approved := old.approved;
    end if;
    new.updated_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_submission_approval on public.course_submissions;
create trigger trg_guard_submission_approval
  before insert or update on public.course_submissions
  for each row execute function public.prevent_submission_self_approval();

revoke execute on function public.prevent_submission_self_approval() from anon, authenticated, public;

alter table public.course_submissions enable row level security;
revoke insert, update, delete on table public.course_submissions from anon, public;

drop policy if exists "course_submissions_owner_or_approved_select" on public.course_submissions;
create policy "course_submissions_owner_or_approved_select" on public.course_submissions
  for select to anon, authenticated
  using (
    (showcase_opt_in = true and approved = true)
    or (auth.uid() = user_id)
  );

drop policy if exists "course_submissions_owner_insert" on public.course_submissions;
create policy "course_submissions_owner_insert" on public.course_submissions
  for insert to authenticated with check (auth.uid() = user_id and approved = false);

drop policy if exists "course_submissions_owner_update" on public.course_submissions;
create policy "course_submissions_owner_update" on public.course_submissions
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "course_submissions_owner_delete" on public.course_submissions;
create policy "course_submissions_owner_delete" on public.course_submissions
  for delete to authenticated using (auth.uid() = user_id);

-- 5. Roadmap items & votes (populated by admins; empty cleanly until seeded with real priorities)
create table if not exists public.roadmap_items (
  id uuid primary key default gen_random_uuid(),
  product_slug text not null check (product_slug in ('platform', 'cliance', 'kestrel', 'nexora', 'owl')),
  lane text not null check (lane in ('now', 'next', 'exploring')),
  title text not null check (char_length(title) between 2 and 120),
  description text not null default '' check (char_length(description) <= 400),
  created_at timestamptz not null default now()
);

create table if not exists public.roadmap_votes (
  item_id uuid not null references public.roadmap_items(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (item_id, user_id)
);

alter table public.roadmap_items enable row level security;
alter table public.roadmap_votes enable row level security;

revoke insert, update, delete on table public.roadmap_items from anon, authenticated, public;
revoke all on table public.roadmap_votes from anon, public;

drop policy if exists "roadmap_items_public_read" on public.roadmap_items;
create policy "roadmap_items_public_read" on public.roadmap_items
  for select to anon, authenticated using (true);

drop policy if exists "roadmap_votes_owner_select" on public.roadmap_votes;
create policy "roadmap_votes_owner_select" on public.roadmap_votes
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "roadmap_votes_owner_insert" on public.roadmap_votes;
create policy "roadmap_votes_owner_insert" on public.roadmap_votes
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "roadmap_votes_owner_delete" on public.roadmap_votes;
create policy "roadmap_votes_owner_delete" on public.roadmap_votes
  for delete to authenticated using (auth.uid() = user_id);

-- 6. Safe RPC: authenticated user's own real Razorpay orders / invoices (matched strictly by verified JWT email)
create or replace function public.get_my_orders()
returns table (
  id uuid,
  receipt text,
  plan_tier text,
  billing_cycle text,
  currency text,
  subtotal_minor integer,
  tax_minor integer,
  amount_minor integer,
  company_name text,
  gstin text,
  razorpay_order_id text,
  razorpay_payment_id text,
  status text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
begin
  if auth.uid() is null or v_email = '' then
    return;
  end if;

  return query
  select po.id, po.receipt, po.plan_tier, po.billing_cycle, po.currency,
         po.subtotal_minor, po.tax_minor, po.amount_minor, po.company_name,
         po.gstin, po.razorpay_order_id, po.razorpay_payment_id, po.status,
         po.created_at
  from public.payment_orders po
  where lower(po.buyer_email) = v_email
  order by po.created_at desc
  limit 50;
end;
$$;

revoke execute on function public.get_my_orders() from anon, public;
grant execute on function public.get_my_orders() to authenticated;

-- 7. Safe extension of verify_certificate(p_code): include optional project links from course_submissions
--    NOTE: DROP + CREATE required because return table shape adds live_url & repo_url.
drop function if exists public.verify_certificate(text);
create or replace function public.verify_certificate(p_code text)
returns table (
  certificate_code text,
  recipient_name text,
  course_slug text,
  course_title text,
  course_duration text,
  issued_at timestamptz,
  live_url text,
  repo_url text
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
         c.course_title, c.course_duration, c.issued_at,
         cs.live_url, cs.repo_url
  from public.certificates c
  left join public.course_submissions cs
    on cs.user_id = c.user_id and cs.course_slug = c.course_slug
  where c.certificate_code = v_code
  limit 1;
end;
$$;

revoke execute on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;

-- 8. Public profile credentials RPC (strictly respects profile_visibility; zero email/user_id leak)
create or replace function public.get_public_profile_summary(p_handle text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_handle text := lower(regexp_replace(trim(coalesce(p_handle, '')), '^@', ''));
  v_prof public.profiles%rowtype;
  v_vis text := 'public';
  v_certs jsonb := '[]'::jsonb;
  v_projects jsonb := '[]'::jsonb;
begin
  select * into v_prof
  from public.profiles p
  where lower(p.handle) = v_handle
  limit 1;

  if not found then
    return null;
  end if;

  select coalesce(up.profile_visibility, 'public') into v_vis
  from public.user_preferences up
  where up.user_id = v_prof.id;

  if v_vis = 'private' and auth.uid() is distinct from v_prof.id then
    return jsonb_build_object('private', true, 'handle', v_prof.handle);
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'certificate_code', c.certificate_code,
    'course_slug', c.course_slug,
    'course_title', c.course_title,
    'course_duration', c.course_duration,
    'issued_at', c.issued_at
  ) order by c.issued_at desc), '[]'::jsonb)
  into v_certs
  from public.certificates c
  where c.user_id = v_prof.id;

  select coalesce(jsonb_agg(jsonb_build_object(
    'course_slug', cs.course_slug,
    'live_url', cs.live_url,
    'repo_url', cs.repo_url,
    'notes', cs.notes
  ) order by cs.updated_at desc), '[]'::jsonb)
  into v_projects
  from public.course_submissions cs
  where cs.user_id = v_prof.id and cs.showcase_opt_in = true;

  return jsonb_build_object(
    'private', false,
    'visibility', v_vis,
    'handle', v_prof.handle,
    'display_name', v_prof.display_name,
    'role_title', v_prof.role_title,
    'bio', v_prof.bio,
    'badges', v_prof.badges,
    'plan_tier', v_prof.plan_tier,
    'certificates', v_certs,
    'projects', v_projects
  );
end;
$$;

revoke execute on function public.get_public_profile_summary(text) from public;
grant execute on function public.get_public_profile_summary(text) to anon, authenticated;
