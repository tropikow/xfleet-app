import type {
  Client,
  Contract,
  ContractStatus,
  ContractVehicle,
  DbClient,
  Driver,
  Vehicle,
} from "@/lib/supabase/types";

export type ContractListItem = Contract & {
  client: Client | null;
  assignments: { count: number }[];
};

export type ContractProfile = Contract & {
  client: Client | null;
  assignments: (ContractVehicle & {
    vehicle: Vehicle | null;
    driver: Driver | null;
  })[];
};

export function listContracts(
  supabase: DbClient,
  organizationId: string,
  options?: { status?: ContractStatus },
) {
  let query = supabase
    .from("contracts")
    .select("*, client:clients(*), assignments:contract_vehicles(count)")
    .eq("organization_id", organizationId)
    .order("start_date", { ascending: false });

  if (options?.status) {
    query = query.eq("status", options.status);
  }

  return query.returns<ContractListItem[]>();
}

export function getContractProfile(
  supabase: DbClient,
  organizationId: string,
  contractId: string,
) {
  return supabase
    .from("contracts")
    .select(
      `*,
       client:clients(*),
       assignments:contract_vehicles(*, vehicle:vehicles(*), driver:drivers(*))`,
    )
    .eq("organization_id", organizationId)
    .eq("id", contractId)
    .single()
    .returns<ContractProfile>();
}
