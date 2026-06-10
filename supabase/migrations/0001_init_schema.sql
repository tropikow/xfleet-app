-- xFleet — initial schema
-- Multi-tenant fleet logistics: organizations own all data; access is granted
-- through memberships (owner / manager / viewer) and enforced by RLS.
-- Paste into Supabase → SQL Editor and run once.

-- ============================================================================
-- Extensions
-- ============================================================================
create extension if not exists pgcrypto;

-- ============================================================================
-- Enums
-- ============================================================================
do $$ begin
  create type membership_role as enum ('owner', 'manager', 'viewer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type vehicle_status as enum ('available', 'rented', 'maintenance', 'out_of_service');
exception when duplicate_object then null; end $$;

do $$ begin
  create type vehicle_kind as enum ('car', 'van', 'truck', 'bus', 'motorcycle', 'other');
exception when duplicate_object then null; end $$;

do $$ begin
  create type client_type as enum ('individual', 'company');
exception when duplicate_object then null; end $$;

do $$ begin
  create type contract_status as enum ('draft', 'active', 'completed', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type recurrence_frequency as enum ('none', 'daily', 'weekly', 'monthly', 'yearly');
exception when duplicate_object then null; end $$;

do $$ begin
  create type transport_purpose as enum ('cargo', 'passengers', 'valuables', 'mixed');
exception when duplicate_object then null; end $$;

-- ============================================================================
-- Tables
-- ============================================================================
create table if not exists organizations (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists memberships (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  role            membership_role not null default 'viewer',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (organization_id, user_id)
);

create table if not exists drivers (
  id                 uuid primary key default gen_random_uuid(),
  organization_id    uuid not null references organizations (id) on delete cascade,
  full_name          text not null,
  document_id        text,
  license_number     text,
  license_expires_on date,
  phone              text,
  email              text,
  is_active          boolean not null default true,
  notes              text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create table if not exists clients (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations (id) on delete cascade,
  name            text not null,
  type            client_type not null default 'company',
  tax_id          text,
  contact_person  text,
  email           text,
  phone           text,
  address         text,
  is_recurring    boolean not null default false,
  notes           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table if not exists vehicles (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations (id) on delete cascade,
  plate           text not null,
  make            text,
  model           text,
  year            int check (year is null or year between 1900 and 2100),
  kind            vehicle_kind not null default 'car',
  status          vehicle_status not null default 'available',
  manager_id      uuid references memberships (id) on delete set null,
  driver_id       uuid references drivers (id) on delete set null,
  notes           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (organization_id, plate)
);

create table if not exists contracts (
  id                   uuid primary key default gen_random_uuid(),
  organization_id      uuid not null references organizations (id) on delete cascade,
  client_id            uuid references clients (id) on delete restrict,
  reference            text,
  purpose              transport_purpose not null default 'cargo',
  status               contract_status not null default 'draft',
  start_date           date not null,
  end_date             date,
  amount               numeric(12, 2) not null default 0 check (amount >= 0),
  currency             char(3) not null default 'USD',
  is_recurring         boolean not null default false,
  recurrence_frequency recurrence_frequency not null default 'none',
  recurrence_interval  int not null default 1 check (recurrence_interval > 0),
  notes                text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  check (end_date is null or end_date >= start_date)
);

-- A contract may cover one or many vehicles (rent a single unit up to a whole
-- fleet); each assignment carries the driver operating that vehicle.
create table if not exists contract_vehicles (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations (id) on delete cascade,
  contract_id     uuid not null references contracts (id) on delete cascade,
  vehicle_id      uuid not null references vehicles (id) on delete restrict,
  driver_id       uuid references drivers (id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (contract_id, vehicle_id)
);

-- ============================================================================
-- Indexes (foreign keys / common lookups)
-- ============================================================================
create index if not exists idx_memberships_user        on memberships (user_id);
create index if not exists idx_drivers_org             on drivers (organization_id);
create index if not exists idx_clients_org             on clients (organization_id);
create index if not exists idx_vehicles_org            on vehicles (organization_id);
create index if not exists idx_vehicles_status         on vehicles (organization_id, status);
create index if not exists idx_vehicles_driver         on vehicles (driver_id);
create index if not exists idx_vehicles_manager        on vehicles (manager_id);
create index if not exists idx_contracts_org           on contracts (organization_id);
create index if not exists idx_contracts_client        on contracts (client_id);
create index if not exists idx_contracts_dates         on contracts (organization_id, start_date, end_date);
create index if not exists idx_contract_vehicles_org   on contract_vehicles (organization_id);
create index if not exists idx_contract_vehicles_ctr   on contract_vehicles (contract_id);
create index if not exists idx_contract_vehicles_veh   on contract_vehicles (vehicle_id);

-- ============================================================================
-- Triggers: keep updated_at fresh
-- ============================================================================
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array[
    'organizations','memberships','drivers','clients',
    'vehicles','contracts','contract_vehicles'
  ] loop
    execute format('drop trigger if exists trg_%1$s_updated_at on %1$s', t);
    execute format(
      'create trigger trg_%1$s_updated_at before update on %1$s
       for each row execute function set_updated_at()', t);
  end loop;
end $$;

-- ============================================================================
-- Tenant integrity for the contract↔vehicle join
-- Sets organization_id from the contract and blocks cross-tenant mixing.
-- SECURITY DEFINER so it can read both rows regardless of the caller's RLS.
-- ============================================================================
create or replace function set_contract_vehicle_org()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  c_org uuid;
  v_org uuid;
  d_org uuid;
begin
  select organization_id into c_org from contracts where id = new.contract_id;
  select organization_id into v_org from vehicles  where id = new.vehicle_id;
  if c_org is null or v_org is null or c_org <> v_org then
    raise exception 'contract and vehicle must belong to the same organization';
  end if;

  if new.driver_id is not null then
    select organization_id into d_org from drivers where id = new.driver_id;
    if d_org is distinct from c_org then
      raise exception 'driver must belong to the same organization';
    end if;
  end if;

  new.organization_id = c_org;
  return new;
end $$;

drop trigger if exists trg_contract_vehicles_org on contract_vehicles;
create trigger trg_contract_vehicles_org
  before insert or update on contract_vehicles
  for each row execute function set_contract_vehicle_org();

-- ============================================================================
-- Auto-grant ownership when an organization is created
-- SECURITY DEFINER so the first membership is inserted past memberships' RLS.
-- ============================================================================
create or replace function handle_new_organization()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null then
    insert into memberships (organization_id, user_id, role)
    values (new.id, auth.uid(), 'owner');
  end if;
  return new;
end $$;

drop trigger if exists trg_organizations_owner on organizations;
create trigger trg_organizations_owner
  after insert on organizations
  for each row execute function handle_new_organization();

-- ============================================================================
-- RLS helper functions
-- SECURITY DEFINER + reading memberships here avoids recursive RLS evaluation.
-- ============================================================================
create or replace function is_org_member(org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from memberships
    where organization_id = org and user_id = auth.uid()
  );
$$;

create or replace function has_org_role(org uuid, roles text[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from memberships
    where organization_id = org
      and user_id = auth.uid()
      and role::text = any (roles)
  );
$$;

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table organizations     enable row level security;
alter table memberships       enable row level security;
alter table drivers           enable row level security;
alter table clients           enable row level security;
alter table vehicles          enable row level security;
alter table contracts         enable row level security;
alter table contract_vehicles enable row level security;

-- organizations -------------------------------------------------------------
drop policy if exists organizations_select on organizations;
create policy organizations_select on organizations
  for select using (is_org_member(id));

drop policy if exists organizations_insert on organizations;
create policy organizations_insert on organizations
  for insert with check (auth.uid() is not null);

drop policy if exists organizations_update on organizations;
create policy organizations_update on organizations
  for update using (has_org_role(id, array['owner']))
  with check (has_org_role(id, array['owner']));

drop policy if exists organizations_delete on organizations;
create policy organizations_delete on organizations
  for delete using (has_org_role(id, array['owner']));

-- memberships (access control is owner-only) --------------------------------
drop policy if exists memberships_select on memberships;
create policy memberships_select on memberships
  for select using (is_org_member(organization_id));

drop policy if exists memberships_insert on memberships;
create policy memberships_insert on memberships
  for insert with check (has_org_role(organization_id, array['owner']));

drop policy if exists memberships_update on memberships;
create policy memberships_update on memberships
  for update using (has_org_role(organization_id, array['owner']))
  with check (has_org_role(organization_id, array['owner']));

drop policy if exists memberships_delete on memberships;
create policy memberships_delete on memberships
  for delete using (has_org_role(organization_id, array['owner']));

-- Domain tables: members read; owner/manager write.
-- (Same four-policy shape applied to drivers, clients, vehicles, contracts,
--  contract_vehicles.)
do $$
declare t text;
begin
  foreach t in array array[
    'drivers','clients','vehicles','contracts','contract_vehicles'
  ] loop
    execute format('drop policy if exists %1$s_select on %1$s', t);
    execute format(
      'create policy %1$s_select on %1$s
       for select using (is_org_member(organization_id))', t);

    execute format('drop policy if exists %1$s_insert on %1$s', t);
    execute format(
      'create policy %1$s_insert on %1$s
       for insert with check (has_org_role(organization_id, array[''owner'',''manager'']))', t);

    execute format('drop policy if exists %1$s_update on %1$s', t);
    execute format(
      'create policy %1$s_update on %1$s
       for update using (has_org_role(organization_id, array[''owner'',''manager'']))
       with check (has_org_role(organization_id, array[''owner'',''manager'']))', t);

    execute format('drop policy if exists %1$s_delete on %1$s', t);
    execute format(
      'create policy %1$s_delete on %1$s
       for delete using (has_org_role(organization_id, array[''owner'',''manager'']))', t);
  end loop;
end $$;

-- ============================================================================
-- Grants (RLS still governs every row; anon gets nothing)
-- ============================================================================
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on function is_org_member(uuid)             to authenticated;
grant execute on function has_org_role(uuid, text[])      to authenticated;
