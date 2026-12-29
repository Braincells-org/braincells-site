-- BrainCells Auth Trigger & Hardened Profile / Preferences RLS Policies
-- Prevents users from escalating plan_tier or badges via direct client UPDATEs.

create or replace function public.prevent_profile_privilege_escalation()
returns trigger language plpgsql set search_path = public as $$
begin
  if current_user not in ('postgres', 'service_role', 'supabase_admin')
     and coalesce(auth.role(), '') <> 'service_role' then
    new.plan_tier := old.plan_tier;
    new.badges := old.badges;
    new.id := old.id;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_profile_escalation on public.profiles;
create trigger trg_prevent_profile_escalation
  before update on public.profiles
  for each row execute function public.prevent_profile_privilege_escalation();

revoke execute on function public.prevent_profile_privilege_escalation() from anon, authenticated, public;

-- Auto-provision profile + default preferences on every new auth.users signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  raw_handle text;
  candidate text;
  suffix text;
  display text;
  role_val text;
begin
  raw_handle := lower(regexp_replace(
    coalesce(new.raw_user_meta_data->>'handle', split_part(coalesce(new.email, 'member'), '@', 1)),
    '[^a-z0-9_-]', '', 'g'
  ));
  if char_length(raw_handle) < 3 then
    raw_handle := 'member';
  end if;
  candidate := left(raw_handle, 24);

  if exists (select 1 from public.reserved_handles where handle = candidate)
     or exists (select 1 from public.profiles where handle = candidate)
     or candidate !~ '^[a-z0-9][a-z0-9_-]{2,29}$' then
    suffix := substr(replace(new.id::text, '-', ''), 1, 6);
    candidate := left(regexp_replace(candidate, '^[^a-z0-9]+', ''), 20);
    if char_length(candidate) < 2 then
      candidate := 'user';
    end if;
    candidate := candidate || '_' || suffix;
  end if;

  display := trim(coalesce(new.raw_user_meta_data->>'display_name', split_part(coalesce(new.email, 'Member'), '@', 1)));
  if char_length(display) < 1 then
    display := 'BrainCells Member';
  end if;

  role_val := trim(coalesce(new.raw_user_meta_data->>'role_title', 'Builder'));
  if char_length(role_val) < 1 then
    role_val := 'Builder';
  end if;

  insert into public.profiles (id, handle, display_name, role_title, plan_tier, badges)
  values (new.id, candidate, left(display, 80), left(role_val, 60), 'free', '{}'::text[])
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

revoke execute on function public.handle_new_user() from anon, authenticated, public;

-- Profiles RLS: owner can update safe profile fields (trigger locks plan_tier/badges/id)
drop policy if exists "profiles_owner_update" on public.profiles;
create policy "profiles_owner_update" on public.profiles
  for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- User preferences RLS: owner can read & insert own preferences row
drop policy if exists "prefs_owner_read" on public.user_preferences;
create policy "prefs_owner_read" on public.user_preferences
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "prefs_owner_insert" on public.user_preferences;
create policy "prefs_owner_insert" on public.user_preferences
  for insert to authenticated
  with check (
    auth.uid() = user_id
    and (accent_color = '#2563EB' or public.has_tier(auth.uid(), 'core'))
    and (density = 'comfortable' or public.has_tier(auth.uid(), 'plus'))
    and (font_pairing = 'jakarta-mono' or public.has_tier(auth.uid(), 'pro'))
  );

-- Support tickets RLS: owner can insert own tickets
drop policy if exists "tickets_owner_insert" on public.support_tickets;
create policy "tickets_owner_insert" on public.support_tickets
  for insert to authenticated
  with check (auth.uid() = user_id);
