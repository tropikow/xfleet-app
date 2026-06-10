import type { Client, Contract, DbClient } from "@/lib/supabase/types";

export type ClientProfile = Client & {
  contracts: Contract[];
};

export function listClients(supabase: DbClient, organizationId: string) {
  return supabase
    .from("clients")
    .select("*")
    .eq("organization_id", organizationId)
    .order("name", { ascending: true })
    .returns<Client[]>();
}

export function getClientProfile(
  supabase: DbClient,
  organizationId: string,
  clientId: string,
) {
  return supabase
    .from("clients")
    .select("*, contracts(*)")
    .eq("organization_id", organizationId)
    .eq("id", clientId)
    .single()
    .returns<ClientProfile>();
}
