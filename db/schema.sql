create table if not exists notes (
  id bigint generated always as identity primary key,
  section_id text not null,
  parent_id bigint null references notes(id) on delete cascade,
  kind text not null,
  author_name text not null,
  visitor_id text not null,
  body text not null,
  created_at timestamptz not null default now(),
  hidden_at timestamptz null,
  hidden_reason text null
);
create index if not exists notes_section_created_idx on notes (section_id, created_at);
create index if not exists notes_parent_idx on notes (parent_id);

create table if not exists votes (
  note_id bigint not null references notes(id) on delete cascade,
  visitor_id text not null,
  value smallint not null check (value in (-1, 1)),
  primary key (note_id, visitor_id)
);

create table if not exists reactions (
  note_id bigint not null references notes(id) on delete cascade,
  visitor_id text not null,
  emoji text not null,
  primary key (note_id, visitor_id, emoji)
);

create table if not exists reports (
  note_id bigint not null references notes(id) on delete cascade,
  visitor_id text not null,
  primary key (note_id, visitor_id)
);
alter table reports add column if not exists ip_hash text not null default '';

create table if not exists rate_events (
  actor text not null,
  action text not null,
  created_at timestamptz not null default now()
);
create index if not exists rate_events_lookup_idx on rate_events (actor, action, created_at);
