import type {
  Contract,
  Client,
  ContractVehicle,
  DbClient,
  Driver,
  Membership,
  Profile,
  Vehicle,
  VehicleStatus,
} from "@/lib/supabase/types";

export type VehicleListItem = Vehicle & {
  driver: Driver | null;
};

export type VehicleProfile = Vehicle & {
  driver: Driver | null;
  manager: (Membership & { profile: Profile | null }) | null;
  assignments: (ContractVehicle & {
    contract: (Contract & { client: Client | null }) | null;
  })[];
};

export function listVehicles(
  supabase: DbClient,
  organizationId: string,
  options?: { status?: VehicleStatus },
) {
  let query = supabase
    .from("vehicles")
    .select("*, driver:drivers(*)")
    .eq("organization_id", organizationId)
    .order("plate", { ascending: true });

  if (options?.status) {
    query = query.eq("status", options.status);
  }

  return query.returns<VehicleListItem[]>();
}

export function getVehicleProfile(
  supabase: DbClient,
  organizationId: string,
  vehicleId: string,
) {
  return supabase
    .from("vehicles")
    .select(
      `*,
       driver:drivers(*),
       manager:memberships(*, profile:profiles(*)),
       assignments:contract_vehicles(*, contract:contracts(*, client:clients(*)))`,
    )
    .eq("organization_id", organizationId)
    .eq("id", vehicleId)
    .single()
    .returns<VehicleProfile>();
}
