-- Only if you already ran the first version's schema.sql
alter table memories add column ai_tags text[] not null default '{}', add column bytes bigint not null default 0;
alter table songs add column bytes bigint not null default 0;

-- Editable partner's name
alter table profiles add column if not exists partner_name text check (length(partner_name) <= 40);
grant update (partner_name) on profiles to authenticated;
