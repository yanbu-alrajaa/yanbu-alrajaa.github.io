-- NoteHub backend schema (draft, to apply once the Supabase project exists).
-- Accounts are owner-created only: sign-up must be disabled in Auth settings,
-- and the control panel creates users through an Edge Function that holds the
-- service-role key. Nothing here trusts the client for roles.

create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null,
  username text not null unique,
  role text not null check (role in ('owner','editor','viewer','advisor')),
  is_ai boolean not null default false,
  disabled boolean not null default false,
  last_seen timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text default '',
  color text default '#16233F',
  icon text default 'doc',
  owner_id uuid not null references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists project_members (
  project_id uuid references projects(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  primary key (project_id, user_id)
);

create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  title text not null,
  pinned boolean not null default false,
  created_by uuid not null references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- A paragraph has a stable id and an author; only the author (or an owner-role
-- user) may change its text. Positions are floats so inserts do not rewrite rows.
create table if not exists paragraphs (
  id uuid primary key default gen_random_uuid(),
  note_id uuid not null references notes(id) on delete cascade,
  author_id uuid not null references profiles(id),
  body text not null default '',
  position double precision not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists paragraph_versions (
  id uuid primary key default gen_random_uuid(),
  paragraph_id uuid not null references paragraphs(id) on delete cascade,
  user_id uuid not null references profiles(id),
  before text not null default '',
  after text not null default '',
  kind text not null default 'edit' check (kind in ('edit','restore')),
  created_at timestamptz not null default now()
);

create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  paragraph_id uuid not null references paragraphs(id) on delete cascade,
  user_id uuid not null references profiles(id),
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists meetings (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  title text not null,
  agenda text default '',
  starts_at timestamptz not null,
  attendee_ids uuid[] not null default '{}',
  reminder_minutes int not null default 15,
  status text not null default 'scheduled' check (status in ('scheduled','live','done')),
  started_at timestamptz,
  ended_at timestamptz,
  summary jsonb,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  meeting_id uuid references meetings(id) on delete cascade,
  user_id uuid not null references profiles(id),
  type text not null default 'idea',
  body text default '',
  audio_path text,
  transcript text default '',
  approved boolean not null default false,
  approved_by uuid references profiles(id),
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists activity (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade,
  user_id uuid references profiles(id),
  type text not null,
  body text not null default '',
  target_id uuid,
  para_id uuid,
  created_at timestamptz not null default now()
);

-- ---------- helpers ----------
create or replace function my_role() returns text language sql stable as $$
  select role from profiles where id = auth.uid()
$$;

create or replace function is_member(p uuid) returns boolean language sql stable as $$
  select exists (select 1 from project_members m where m.project_id = p and m.user_id = auth.uid())
      or exists (select 1 from projects pr where pr.id = p and pr.owner_id = auth.uid())
$$;

-- ---------- row level security ----------
alter table profiles enable row level security;
alter table projects enable row level security;
alter table project_members enable row level security;
alter table notes enable row level security;
alter table paragraphs enable row level security;
alter table paragraph_versions enable row level security;
alter table comments enable row level security;
alter table meetings enable row level security;
alter table messages enable row level security;
alter table activity enable row level security;

create policy profiles_read on profiles for select using (true);
create policy profiles_self_update on profiles for update using (id = auth.uid());

create policy projects_read on projects for select using (is_member(id));
create policy projects_owner_write on projects for all using (my_role() = 'owner') with check (my_role() = 'owner');

create policy members_read on project_members for select using (is_member(project_id));
create policy members_owner_write on project_members for all using (my_role() = 'owner') with check (my_role() = 'owner');

create policy notes_read on notes for select using (is_member(project_id));
create policy notes_write on notes for insert with check (is_member(project_id) and my_role() in ('owner','editor','advisor'));
create policy notes_update on notes for update using (is_member(project_id) and my_role() in ('owner','editor','advisor'));

create policy paragraphs_read on paragraphs for select using (
  exists (select 1 from notes n where n.id = note_id and is_member(n.project_id)));
create policy paragraphs_insert on paragraphs for insert with check (
  author_id = auth.uid() and exists (select 1 from notes n where n.id = note_id and is_member(n.project_id)));
-- nobody edits another person's words, the owner included: the author only
create policy paragraphs_update on paragraphs for update using (
  author_id = auth.uid()) with check (author_id = auth.uid());

create policy versions_read on paragraph_versions for select using (
  exists (select 1 from paragraphs p join notes n on n.id = p.note_id
          where p.id = paragraph_id and is_member(n.project_id)));
create policy versions_insert on paragraph_versions for insert with check (user_id = auth.uid());

create policy comments_read on comments for select using (
  exists (select 1 from paragraphs p join notes n on n.id = p.note_id
          where p.id = paragraph_id and is_member(n.project_id)));
create policy comments_insert on comments for insert with check (
  user_id = auth.uid() and my_role() <> 'viewer');

create policy meetings_read on meetings for select using (is_member(project_id));
create policy meetings_write on meetings for all using (
  is_member(project_id) and my_role() in ('owner','editor','advisor')) with check (
  is_member(project_id) and my_role() in ('owner','editor','advisor'));

create policy messages_read on messages for select using (is_member(project_id));
create policy messages_insert on messages for insert with check (
  user_id = auth.uid() and is_member(project_id) and my_role() <> 'viewer');
-- only the project owner approves the final idea
create policy messages_approve on messages for update using (my_role() = 'owner');

create policy activity_read on activity for select using (project_id is null or is_member(project_id));
create policy activity_insert on activity for insert with check (user_id = auth.uid());

-- ---------- storage ----------
-- bucket "voice": private. Path: <project_id>/<message_id>.webm
-- policy: members of the project can read and write their own uploads.

-- ---------- push ----------
-- table for web-push subscriptions, one row per device
create table if not exists push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  endpoint text not null unique,
  keys jsonb not null,
  created_at timestamptz not null default now()
);
alter table push_subscriptions enable row level security;
create policy push_own on push_subscriptions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
