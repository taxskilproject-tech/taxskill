import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { useWorkspace } from "@/features/auth/providers/workspace-context";
import { CURRENT_OPERATION_MODE } from "@/features/operations/constants/health";
import { loadOperations } from "@/features/operations/repositories/operations.repository";
import { evaluateOperationsHealth } from "@/features/operations/utils/evaluate-operations-health";
import { useDataScope } from "@/lib/query/hooks/use-data-scope";
import { createScopedQueryKey } from "@/lib/query/utils/query-keys";

export function OperationNotice() {
  const { context } = useWorkspace();
  const scope = useDataScope();
  const { data, error } = useQuery({
    queryKey: createScopedQueryKey(scope!, "operations"),
    queryFn: ({ signal }) => loadOperations(context.organization.id, signal),
    enabled: context.member.is_admin,
  });
  if (!context.member.is_admin) return null;
  const evaluation =
    data &&
    evaluateOperationsHealth({
      snapshot: data,
      mode: CURRENT_OPERATION_MODE,
      now: Date.parse(data.checked_at),
    });
  if (!error && !evaluation?.issues.length) return null;
  return (
    <Link
      href="/configuracion?tab=operacion"
      className="block rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
    >
      {error
        ? "No se pudo verificar la operación"
        : `Operación productiva · ${evaluation?.issues.length} incidencias`}
      {data?.backup_overdue && " · Respaldo pendiente de verificación"}{" "}
      <span className="underline">Revisar operación</span>
    </Link>
  );
}
