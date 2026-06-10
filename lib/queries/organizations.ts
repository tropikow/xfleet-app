import type {
  DbClient,
  Membership,
  Organization,
  Profile,
} from "@/lib/supabase/types";

export type OrganizationMembership = Membership & {
  organization: Organization | null;
};

export type MemberWithProfile = Membership & {
  profile: Profile | null;
};

export async function getUserOrganizations(supabase: DbClient) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { data: [] as OrganizationMembership[], error: null };
  }

  return supabase
    .from("memberships")
    .select("*, organization:organizations(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .returns<OrganizationMembership[]>();
}

export function listMembers(supabase: DbClient, organizationId: string) {
  return supabase
    .from("memberships")
    .select("*, profile:profiles(*)")
    .eq("organization_id", organizationId)
    .order("role", { ascending: true })
    .returns<MemberWithProfile[]>();
}
