-- V-alk · esquema para Supabase (ejecutar en SQL Editor)
create table if not exists valk_users (
  email      text primary key,
  data       jsonb not null,
  created_at timestamptz not null default now()
);
create table if not exists valk_orders (
  "order"    text primary key,
  data       jsonb not null,
  created_at timestamptz not null default now()
);
create table if not exists valk_meta (
  id      int primary key default 1 check (id = 1),
  version bigint not null default 0
);
insert into valk_meta (id, version) values (1, 0) on conflict do nothing;

create or replace function valk_bump() returns bigint
language sql as $$
  update valk_meta set version = version + 1 where id = 1 returning version;
$$;

-- Acceso solo desde el servidor (service_role); sin políticas = ningún acceso público directo
alter table valk_users  enable row level security;
alter table valk_orders enable row level security;
alter table valk_meta   enable row level security;
