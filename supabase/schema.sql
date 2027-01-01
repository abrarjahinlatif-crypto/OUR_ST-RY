-- OurStory database. Paste this whole file into Supabase > SQL Editor and press Run (once).
create table couples (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Our story',
  invite_code text not null unique default upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)),
  together_since date,
  timezone text not null default 'Asia/Dhaka'
);
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  couple_id uuid not null references couples on delete cascade,
  display_name text not null,
  partner_name text check (length(partner_name) <= 40),
  remind_days int[] not null default '{3,0}',
  email_on boolean not null default true
);
create table occasions (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references couples on delete cascade,
  kind text not null,
  title text not null,
  date date not null,
  repeats boolean not null default true,
  for_user uuid references profiles on delete set null
);
create table memories (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references couples on delete cascade,
  author uuid not null default auth.uid() references profiles on delete cascade,
  media text not null check (media in ('photo','video')),
  path text not null unique,
  caption text not null default '',
  note text not null default '',
  kind text not null default 'justbecause',
  taken_on date,
  reveal_on date,
  favorite boolean not null default false,
  ai_tags text[] not null default '{}',
  bytes bigint not null default 0,
  created_at timestamptz not null default now()
);
create table letters (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references couples on delete cascade,
  author uuid not null default auth.uid() references profiles on delete cascade,
  title text not null,
  body text not null,
  kind text not null default 'justbecause',
  reveal_on date,
  created_at timestamptz not null default now()
);
create table wishes (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references couples on delete cascade,
  text text not null,
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create table songs (
  couple_id uuid not null references couples on delete cascade,
  kind text not null,
  path text not null,
  bytes bigint not null default 0,
  primary key (couple_id, kind)
);
create table push_subscriptions (
  endpoint text primary key check (endpoint like 'https://%'),
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  subscription jsonb not null
);
create table reminder_log (
  user_id uuid not null references profiles on delete cascade,
  occasion_id uuid not null references occasions on delete cascade,
  target date not null,
  days_before int not null,
  primary key (user_id, occasion_id, target, days_before)
);
create table nudges (
  id bigint generated always as identity primary key,
  from_user uuid not null references profiles on delete cascade,
  created_at timestamptz not null default now()
);

-- Helpers
create function my_couple() returns uuid language sql stable security definer set search_path = public as
$$ select couple_id from profiles where id = auth.uid() $$;

create function couple_today() returns date language sql stable security definer set search_path = public as
$$ select (now() at time zone coalesce((select timezone from couples where id = my_couple()), 'Asia/Dhaka'))::date $$;

create function create_couple(p_name text, p_space text) returns void language plpgsql security definer set search_path = public as $$
declare c uuid;
begin
  if auth.uid() is null then raise exception 'Please log in first'; end if;
  insert into couples (name) values (coalesce(nullif(trim(p_space),''),'Our story')) returning id into c;
  insert into profiles (id, couple_id, display_name) values (auth.uid(), c, trim(p_name));
  insert into occasions (couple_id, kind, title, date) values
    (c,'newyear','New Year','2027-01-01'),
    (c,'valentine','Valentine''s Day','2027-02-14'),
    (c,'boishakh','Pohela Boishakh','2027-04-14');
end $$;

create function join_couple(p_name text, p_code text) returns void language plpgsql security definer set search_path = public as $$
declare c uuid;
begin
  if auth.uid() is null then raise exception 'Please log in first'; end if;
  select id into c from couples where invite_code = upper(trim(p_code)) for update;
  if c is null then raise exception 'That invite code does not match any space'; end if;
  if (select count(*) from profiles where couple_id = c) >= 2 then raise exception 'This space already has two people'; end if;
  insert into profiles (id, couple_id, display_name) values (auth.uid(), c, trim(p_name));
end $$;

-- Lets you see how many surprises are waiting without seeing what they are
create function sealed_count() returns int language sql stable security definer set search_path = public as $$
  select (select count(*) from memories where couple_id = my_couple() and author <> auth.uid() and reveal_on > couple_today())::int
       + (select count(*) from letters  where couple_id = my_couple() and author <> auth.uid() and reveal_on > couple_today())::int
$$;

revoke execute on function create_couple(text,text), join_couple(text,text), sealed_count() from public, anon;
grant execute on function create_couple(text,text), join_couple(text,text), sealed_count() to authenticated;

-- Row level security
alter table couples enable row level security;
alter table profiles enable row level security;
alter table occasions enable row level security;
alter table memories enable row level security;
alter table letters enable row level security;
alter table wishes enable row level security;
alter table songs enable row level security;
alter table push_subscriptions enable row level security;
alter table reminder_log enable row level security;
alter table nudges enable row level security;

create policy couple_read on couples for select using (id = my_couple());
create policy couple_edit on couples for update using (id = my_couple());
create policy profile_read on profiles for select using (couple_id = my_couple());
create policy profile_edit on profiles for update using (id = auth.uid());
-- People may only change these columns (never which couple a row belongs to)
revoke update on couples, profiles, memories, letters from anon, authenticated;
grant update (name, together_since, timezone) on couples to authenticated;
grant update (display_name, partner_name, remind_days, email_on) on profiles to authenticated;
grant update (caption, note, kind, taken_on, favorite) on memories to authenticated;
grant update (title, body, kind) on letters to authenticated;

create policy occasions_all on occasions for all using (couple_id = my_couple()) with check (couple_id = my_couple());
create policy wishes_all on wishes for all using (couple_id = my_couple()) with check (couple_id = my_couple());
create policy songs_all on songs for all using (couple_id = my_couple())
  with check (couple_id = my_couple() and path like my_couple()::text || '/songs/%');

create policy memories_read on memories for select using (couple_id = my_couple() and (author = auth.uid() or reveal_on is null or reveal_on <= couple_today()));
create policy memories_add on memories for insert with check (couple_id = my_couple() and author = auth.uid() and path like my_couple()::text || '/media/%');
create policy memories_edit on memories for update using (couple_id = my_couple() and (author = auth.uid() or reveal_on is null or reveal_on <= couple_today()));
create policy memories_remove on memories for delete using (author = auth.uid());

create policy letters_read on letters for select using (couple_id = my_couple() and (author = auth.uid() or reveal_on is null or reveal_on <= couple_today()));
create policy letters_add on letters for insert with check (couple_id = my_couple() and author = auth.uid());
create policy letters_edit on letters for update using (author = auth.uid());
create policy letters_remove on letters for delete using (author = auth.uid());

create policy push_own on push_subscriptions for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Photos, videos and songs live in your S3-compatible bucket; only the server can hand out links.
