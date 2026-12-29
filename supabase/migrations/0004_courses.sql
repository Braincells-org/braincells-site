-- BrainCells Courses Persistence: User Progress & Personal Lesson Notes
-- Strict owner-only RLS policies for authenticated users.

create table if not exists public.course_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null check (char_length(course_slug) between 1 and 80),
  lesson_slug text not null check (char_length(lesson_slug) between 1 and 80),
  completed boolean not null default true,
  completed_at timestamptz not null default now(),
  primary key (user_id, course_slug, lesson_slug)
);

create index if not exists idx_course_progress_user_course
  on public.course_progress (user_id, course_slug);

create table if not exists public.course_notes (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null check (char_length(course_slug) between 1 and 80),
  lesson_slug text not null check (char_length(lesson_slug) between 1 and 80),
  note_text text not null default '' check (char_length(note_text) <= 8000),
  updated_at timestamptz not null default now(),
  primary key (user_id, course_slug, lesson_slug)
);

create or replace function public.set_course_notes_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_course_notes_updated_at on public.course_notes;
create trigger trg_course_notes_updated_at
  before update on public.course_notes
  for each row execute function public.set_course_notes_updated_at();

revoke execute on function public.set_course_notes_updated_at() from anon, authenticated, public;

alter table public.course_progress enable row level security;
alter table public.course_notes enable row level security;

revoke all on table public.course_progress from anon, public;
revoke all on table public.course_notes from anon, public;

drop policy if exists "course_progress_owner_select" on public.course_progress;
create policy "course_progress_owner_select" on public.course_progress
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "course_progress_owner_insert" on public.course_progress;
create policy "course_progress_owner_insert" on public.course_progress
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "course_progress_owner_update" on public.course_progress;
create policy "course_progress_owner_update" on public.course_progress
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "course_progress_owner_delete" on public.course_progress;
create policy "course_progress_owner_delete" on public.course_progress
  for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "course_notes_owner_select" on public.course_notes;
create policy "course_notes_owner_select" on public.course_notes
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "course_notes_owner_insert" on public.course_notes;
create policy "course_notes_owner_insert" on public.course_notes
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "course_notes_owner_update" on public.course_notes;
create policy "course_notes_owner_update" on public.course_notes
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "course_notes_owner_delete" on public.course_notes;
create policy "course_notes_owner_delete" on public.course_notes
  for delete to authenticated using (auth.uid() = user_id);
