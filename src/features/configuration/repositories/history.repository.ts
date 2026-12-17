import { z } from "zod";

import type { SoftDeleteEntity } from "@/domain/access/types/access.types";
import {
  requireBrowserClient,
  requireData,
} from "@/features/access/repositories/access.repository";
import type { DeletedRecord } from "@/features/configuration/types/configuration.types";

const rowSchema = z.object({
  id: z.uuid().optional(),
  user_id: z.uuid().optional(),
  revision: z.number().int(),
  name: z.string().optional(),
  full_name: z.string().optional(),
  legal_name: z.string().optional(),
  deleted_at: z.string(),
  deletion_reason: z.string(),
});

export async function listDeleted(
  organizationId: string,
  entity: SoftDeleteEntity,
  signal: AbortSignal,
  page = 1,
  search = "",
): Promise<DeletedRecord[]> {
  const client = requireBrowserClient();
  const columns =
    entity === "profiles"
      ? "user_id,full_name,revision,deleted_at,deletion_reason,organization_members!organization_members_user_id_fkey!inner(organization_id)"
      : "*";
  let query = client.from(entity).select(columns).not("deleted_at", "is", null);
  if (entity === "organizations")
    query = query.filter("id", "eq", organizationId);
  else if (entity === "profiles")
    query = query.filter(
      "organization_members.organization_id",
      "eq",
      organizationId,
    );
  else query = query.filter("organization_id", "eq", organizationId);
  if (search.trim())
    query = query.ilike(
      "deletion_reason",
      "%" + search.trim().replaceAll(/[%_]/g, "") + "%",
    );
  const result = await query
    .order("deleted_at", { ascending: false })
    .order(entity === "profiles" ? "user_id" : "id")
    .range((page - 1) * 25, page * 25)
    .abortSignal(signal);
  return z
    .array(rowSchema)
    .parse(requireData(result.data, result.error))
    .map((row) => ({
      id: row.id ?? row.user_id!,
      revision: row.revision,
      label:
        row.name ?? row.legal_name ?? row.full_name ?? row.id ?? "Registro",
      reason: row.deletion_reason,
      deletedAt: row.deleted_at,
    }));
}
