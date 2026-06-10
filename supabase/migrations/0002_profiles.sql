-- xFleet — user profiles & signup provisioning
-- Each signed-up user gets an app profile and their own organization (their
-- business), and becomes its owner. Run after 0001_init_schema.sql.

-- ============================================================================
-- Table
-- ============================================================================
create table if not exists profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text,
  avatar_url text,
  phone      text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on profiles;
create trigger trg_profiles_updated_at before update on profiles
  for each row execute function set_updated_at();

-- Link memberships to profiles (both keyed on the auth user) so a member's
-- profile can be embedded from a membership in a single query.
do $$ begin
  alter table memberships
    add constraint memberships_user_id_profiles_fkey
    foreign key (user_id) references profiles (id) on delete cascade;
exception when duplicate_object then null; end $$;

-- ============================================================================
-- Signup provisioning: profile + organization + owner membership
-- SECURITY DEFINER so it writes past RLS during the auth signup transaction,
-- where auth.uid() is not yet available.
-- Business name and full name are read from signup metadata when provided.
-- ============================================================================
create or replace function handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  new_org_id uuid;
begin
  insert into profiles (id, full_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'full_name', ''));

  insert into organizations (name)
  values (coalesce(nullif(new.raw_user_meta_data ->> 'business_name', ''), 'My business'))
  returning id into new_org_id;

  insert into memberships (organization_id, user_id, role)
  values (new_org_id, new.id, 'owner');

  return new;
end $$;

drop trigger if exists trg_auth_user_created on auth.users;
create trigger trg_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ============================================================================
-- RLS helper: do the caller and the target user share an organization?
-- SECURITY DEFINER to read memberships without recursive RLS.
-- ============================================================================
create or replace function shares_organization(target uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from memberships me
    join memberships them on them.organization_id = me.organization_id
    where me.user_id = auth.uid()
      and them.user_id = target
  );
$$;

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table profiles enable row level security;

drop policy if exists profiles_select on profiles;
create policy profiles_select on profiles
  for select using (id = auth.uid() or shares_organization(id));

drop policy if exists profiles_update on profiles;
create policy profiles_update on profiles
  for update using (id = auth.uid())
  with check (id = auth.uid());

-- ============================================================================
-- Grants
-- ============================================================================
grant select, update on profiles to authenticated;
grant execute on function shares_organization(uuid) to authenticated;
