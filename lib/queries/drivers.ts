import type { DbClient, Driver, Vehicle } from "@/lib/supabase/types";

export type DriverProfile = Driver & {
  vehicles: Vehicle[];
};

export function listDrivers(
  supabase: DbClient,
  organizationId: string,
  options?: { activeOnly?: boolean },
) {
  let query = supabase
    .from("drivers")
    .select("*")
    .eq("organization_id", organizationId)
    .order("full_name", { ascending: true });

  if (options?.activeOnly) {
    query = query.eq("is_active", true);
  }

  return query.returns<Driver[]>();
}

export function getDriverProfile(
  supabase: DbClient,
  organizationId: string,
  driverId: string,
) {
  return supabase
    .from("drivers")
    .select("*, vehicles(*)")
    .eq("organization_id", organizationId)
    .eq("id", driverId)
    .single()
    .returns<DriverProfile>();
}
