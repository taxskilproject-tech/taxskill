"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/atoms/button";
import { SelectField } from "@/components/molecules/select-field";
import { SectionPanel } from "@/components/organisms/section-panel";
import { formatLimaDateTime } from "@/domain/time/utils/instant";
import { QueryState } from "@/features/access/components/query-state";
import { useWorkspace } from "@/features/auth/providers/workspace-context";
import { OperationsStatus } from "@/features/operations/components/operations-status";
import { CURRENT_OPERATION_MODE } from "@/features/operations/constants/health";
import { loadOperations } from "@/features/operations/repositories/operations.repository";
import type { OperationMode } from "@/features/operations/types/operations.types";
import { useDataScope } from "@/lib/query/hooks/use-data-scope";
import { createScopedQueryKey } from "@/lib/query/utils/query-keys";

export function OperationsPanel() {
  const [mode, setMode] = useState<OperationMode>(CURRENT_OPERATION_MODE);
  const { context } = useWorkspace();
  const scope = useDataScope();
  const query = useQuery({
    queryKey: createScopedQueryKey(scope!, "operations"),
    queryFn: ({ signal }) => loadOperations(context.organization.id, signal),
    enabled: context.member.is_admin,
  });
  const lastBackup = query.data?.last_backup_at
    ? formatLimaDateTime(query.data.last_backup_at)
    : null;
  return (
    <SectionPanel
      headingId="operations-heading"
      title="Operación del sistema"
      description="Incidencias de cargas, generación, responsables, WhatsApp y respaldos del estudio."
    >
      <div className="flex flex-wrap items-end gap-4">
        <SelectField
          id="operation-mode"
          label="Modo de evaluación"
          value={mode}
          onChange={(event) =>
            setMode(
              event.target.value === "prepublication" ||
                event.target.value === "generation_only"
                ? event.target.value
                : "production",
            )
          }
        >
          <option value="generation_only">Sin WhatsApp</option>
          <option value="production">Con WhatsApp</option>
          <option value="prepublication">Prepublicación</option>
        </SelectField>
        <Button
          loading={query.isFetching}
          loadingText="Consultando estado…"
          onClick={() => {
            void query.refetch();
          }}
          variant="secondary"
        >
          Actualizar estado
        </Button>
      </div>
      <QueryState
        loading={query.isPending}
        error={query.error}
        onRetry={() => {
          void query.refetch();
        }}
        retrying={query.isFetching}
      >
        {query.data && <OperationsStatus mode={mode} snapshot={query.data} />}
      </QueryState>
      {query.data && (
        <div className="space-y-2 rounded-lg border border-slate-200 p-4 text-sm">
          <p>
            Último respaldo confirmado:{" "}
            {lastBackup?.ok ? `${lastBackup.data} (Lima)` : "Sin registro"}.
          </p>
          <p>
            Objetivo diario · Recuperación en 8 horas · Retención de 30 días
          </p>
          {query.data.backup_overdue && (
            <p className="font-medium text-red-800">
              Verifica el ejecutor de copias y la última restauración aislada de
              base y archivos.
            </p>
          )}
          <details>
            <summary className="cursor-pointer py-3 font-medium">
              Antes de activar la programación
            </summary>
            <ol className="list-decimal space-y-2 pl-5">
              <li>Confirma la copia y el ensayo de recuperación.</li>
              <li>
                Verifica empresas, responsables y destinatarios. Excluye cuentas
                de prueba.
              </li>
              <li>
                Revisa el volumen pendiente y simula la generación en el
                laboratorio.
              </li>
              <li>
                Tras la activación autorizada, confirma ejecución, recepción y
                alertas.
              </li>
            </ol>
          </details>
        </div>
      )}
    </SectionPanel>
  );
}
