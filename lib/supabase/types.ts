import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database, Tables, Enums } from "@/lib/supabase/database.types";

export type DbClient = SupabaseClient<Database>;

export type Organization = Tables<"organizations">;
export type Membership = Tables<"memberships">;
export type Profile = Tables<"profiles">;
export type Driver = Tables<"drivers">;
export type Client = Tables<"clients">;
export type Vehicle = Tables<"vehicles">;
export type Contract = Tables<"contracts">;
export type ContractVehicle = Tables<"contract_vehicles">;

export type VehicleStatus = Enums<"vehicle_status">;
export type ContractStatus = Enums<"contract_status">;
export type MembershipRole = Enums<"membership_role">;
