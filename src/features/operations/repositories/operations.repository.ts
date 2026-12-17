import { requireBrowserClient } from "@/features/access/repositories/access.repository";
import { operationsSnapshotSchema } from "@/features/operations/contracts/operations.schema";
import { decodeRpc } from "@/lib/supabase/utils/decode-rpc";

import { pendingPreparationCount } from "./preparation.repository";

export async function loadOperations(
  organizationId: string,
  signal: AbortSignal,
) {
  const client = requireBrowserClient();
  const [result, waiting] = await Promise.all([
    client
      .rpc("h08_health", { p_organization_id: organizationId })
      .abortSignal(signal),
    pendingPreparationCount(client, organizationId, signal),
  ]);
  const parsed = decodeRpc(result.data, result.error, operationsSnapshotSchema);
  if (!parsed.ok) throw parsed.error;
  return { ...parsed.data, pending_preparation: waiting };
}
