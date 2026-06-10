-- xFleet — sample data to validate the schema and query helpers.
--
-- Run AFTER 0001 and 0002, and AFTER at least one user exists (sign up in the
-- app, or Supabase → Authentication → Add user). The seed attaches to that
-- user's organization so the data is visible through RLS when they log in.
--
-- By default it targets the most recently created user. To pin a specific
-- account, set target_email below. Safe to re-run: it skips if the org already
-- has vehicles.

do $$
declare
  target_email text := null;  -- e.g. 'owner@example.com'; null = latest user

  v_user_id       uuid;
  v_org_id        uuid;
  v_membership_id uuid;

  drv_carlos uuid := gen_random_uuid();
  drv_lucia  uuid := gen_random_uuid();
  drv_diego  uuid := gen_random_uuid();

  cli_andes   uuid := gen_random_uuid();
  cli_logi    uuid := gen_random_uuid();
  cli_roberto uuid := gen_random_uuid();

  veh_truck uuid := gen_random_uuid();
  veh_van   uuid := gen_random_uuid();
  veh_bus   uuid := gen_random_uuid();
  veh_car   uuid := gen_random_uuid();

  con_andes uuid := gen_random_uuid();
  con_logi  uuid := gen_random_uuid();
begin
  select id into v_user_id
  from auth.users
  where target_email is null or email = target_email
  order by created_at desc
  limit 1;

  if v_user_id is null then
    raise exception
      'No matching auth user. Create a user first (sign up in the app or '
      'Supabase → Authentication → Add user), then re-run this seed.';
  end if;

  select organization_id, id into v_org_id, v_membership_id
  from memberships
  where user_id = v_user_id and role = 'owner'
  order by created_at asc
  limit 1;

  if v_org_id is null then
    raise exception 'User % has no owner organization to seed.', v_user_id;
  end if;

  if exists (select 1 from vehicles where organization_id = v_org_id) then
    raise notice 'Organization % already has vehicles; skipping seed.', v_org_id;
    return;
  end if;

  -- Drivers
  insert into drivers (id, organization_id, full_name, license_number, license_expires_on, phone, email) values
    (drv_carlos, v_org_id, 'Carlos Mendoza',   'LIC-100245', '2027-03-15', '+51 987 100 200', 'carlos.mendoza@example.com'),
    (drv_lucia,  v_org_id, 'Lucía Fernández',  'LIC-100388', '2026-11-30', '+51 987 300 400', 'lucia.fernandez@example.com'),
    (drv_diego,  v_org_id, 'Diego Ramírez',    'LIC-100517', '2028-01-20', '+51 987 500 600', 'diego.ramirez@example.com');

  -- Clients (lessees)
  insert into clients (id, organization_id, name, type, tax_id, contact_person, email, phone, is_recurring) values
    (cli_andes,   v_org_id, 'Minera Andes S.A.', 'company',    '20100000001', 'Patricia Rojas', 'logistica@mineraandes.com', '+51 1 555 0100', true),
    (cli_logi,    v_org_id, 'LogiCarga EIRL',    'company',    '20100000002', 'Marco Salinas',  'ops@logicarga.com',         '+51 1 555 0200', false),
    (cli_roberto, v_org_id, 'Roberto Salas',     'individual', null,          null,             'roberto.salas@example.com', '+51 999 888 777', false);

  -- Vehicles (mix of statuses; manager-in-charge is the owner)
  insert into vehicles (id, organization_id, plate, make, model, year, kind, status, manager_id, driver_id) values
    (veh_truck, v_org_id, 'ABC-123', 'Volvo',  'FH16',     2022, 'truck', 'rented',      v_membership_id, drv_carlos),
    (veh_van,   v_org_id, 'DEF-456', 'Mercedes','Sprinter', 2023, 'van',   'available',   v_membership_id, drv_lucia),
    (veh_bus,   v_org_id, 'GHI-789', 'Scania', 'Touring',   2021, 'bus',   'maintenance', v_membership_id, null),
    (veh_car,   v_org_id, 'JKL-012', 'Toyota', 'Corolla',   2024, 'car',   'available',   v_membership_id, drv_diego);

  -- Contracts
  insert into contracts (id, organization_id, client_id, reference, purpose, status, start_date, end_date, amount, currency, is_recurring, recurrence_frequency, recurrence_interval) values
    (con_andes, v_org_id, cli_andes, 'CT-2026-001', 'cargo',      'active', '2026-06-01', '2026-12-31', 4500.00, 'USD', true,  'monthly', 1),
    (con_logi,  v_org_id, cli_logi,  'CT-2026-002', 'passengers', 'draft',  '2026-07-01', null,          900.00, 'USD', false, 'none',    1);

  -- Contract ↔ vehicle assignments (org_id filled by trigger)
  insert into contract_vehicles (contract_id, vehicle_id, driver_id) values
    (con_andes, veh_truck, drv_carlos),  -- fleet rental: two vehicles
    (con_andes, veh_van,   drv_lucia),
    (con_logi,  veh_car,   drv_diego);

  raise notice 'Seeded organization % for user %.', v_org_id, v_user_id;
end $$;
