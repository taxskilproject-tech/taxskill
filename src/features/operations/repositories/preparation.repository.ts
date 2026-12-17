import type { AppSupabaseClient } from "@/lib/supabase/types/client.types";

export async function pendingPreparationCount(
  client: AppSupabaseClient,
  organizationId: string,
  signal: AbortSignal,
) {
  const { count, error } = await client
    .from("requirement_rules")
    .select("id,companies!inner(id)", { head: true, count: "exact" })
    .eq("organization_id", organizationId)
    .eq("preparation_pending", true)
    .is("deleted_at", null)
    .eq("companies.status", "active")
    .is("companies.deleted_at", null)
    .abortSignal(signal);
  return error ? null : count;
}
