import Link from "next/link";
import { useState } from "react";

import { Badge } from "@/components/atoms/badge";
import { FOCUS_RING } from "@/components/constants/control-styles";
import { CheckboxField } from "@/components/molecules/checkbox-field";
import { MODULE_LABELS } from "@/domain/documents/constants/engine";
import { catalogUsageSchema } from "@/domain/documents/contracts/template.schema";
import { Pagination } from "@/features/access/components/pagination";
import { QueryState } from "@/features/access/components/query-state";
import { useDocumentQuery } from "@/features/documents/hooks/use-document-query";
import type {
  CatalogCompanyUsageProps,
  CatalogUsageProps,
} from "@/features/documents/types/document-ui.types";

function CatalogCompanyUsage({ module, row }: CatalogCompanyUsageProps) {
  const hasConfiguration =
    row.active_count + row.pending_count + row.paused_count > 0;
  const params = new URLSearchParams({
    tab: "reglas",
    rulesCompany: row.company_id,
    rulesModule: module,
  });
  return (
    <li className="rounded-lg border border-slate-200 bg-white px-3 py-3">
      <div className="flex flex-wrap items-start justify-between gap-x-3">
        <div className="min-w-0">
          <h4 className="text-sm font-semibold wrap-break-word">
            {row.company_name}
          </h4>
          <p className="text-xs text-slate-600">RUC {row.ruc}</p>
        </div>
        {!row.deleted_at && (
          <Link
            aria-label={`Abrir configuración de ${row.company_name}`}
            className={`inline-flex min-h-11 items-center rounded-md text-sm font-medium text-blue-800 underline underline-offset-4 ${FOCUS_RING}`}
            href={`/configuracion?${params}`}
          >
            Abrir configuración
          </Link>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {row.deleted_at && <Badge>Empresa eliminada</Badge>}
        {!row.deleted_at && row.active_count > 0 && (
          <Badge tone="success">
            {row.active_count === 1 ? "Activo" : `${row.active_count} activos`}
          </Badge>
        )}
        {!row.deleted_at && row.pending_count > 0 && (
          <Badge tone="warning">
            {row.pending_count === 1
              ? "Sin responsable asignado"
              : `${row.pending_count} sin responsable asignado`}
          </Badge>
        )}
        {!row.deleted_at && row.paused_count > 0 && (
          <Badge>
            {row.paused_count === 1
              ? "Pausado"
              : `${row.paused_count} pausados`}
          </Badge>
        )}
        {!row.deleted_at && !hasConfiguration && <Badge>Solo historial</Badge>}
      </div>
    </li>
  );
}

export function CatalogUsage({ item }: CatalogUsageProps) {
  const [history, setHistory] = useState(false);
  const [page, setPage] = useState(1);
  const query = useDocumentQuery(
    "catalog_usage",
    { id: item.id, page, include_history: history },
    catalogUsageSchema,
  );
  const usage = query.data;
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
        <p className="text-sm font-semibold">{item.name}</p>
        <p className="text-sm text-slate-600">{MODULE_LABELS[item.module]}</p>
      </div>
      <CheckboxField
        id={`usage-history-${item.id}`}
        label="Incluir registros históricos y empresas eliminadas"
        checked={history}
        onChange={(event) => {
          setHistory(event.target.checked);
          setPage(1);
        }}
      />
      <QueryState
        loading={query.isPending}
        error={query.error}
        retrying={query.isFetching}
        onRetry={() => {
          void query.refetch();
        }}
      >
        {usage && usage.count > 0 ? (
          <section
            aria-labelledby="catalog-usage-companies"
            className="space-y-2"
          >
            <h3 className="text-sm font-semibold" id="catalog-usage-companies">
              {usage.count} {usage.count === 1 ? "empresa" : "empresas"}
            </h3>
            <ul className="space-y-2">
              {usage.rows.map((row) => (
                <CatalogCompanyUsage
                  key={row.company_id}
                  module={item.module}
                  row={row}
                />
              ))}
            </ul>
            {usage.count > usage.rows.length && (
              <Pagination count={usage.count} page={page} onPage={setPage} />
            )}
          </section>
        ) : (
          <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">
            {history
              ? "No hay empresas con uso actual o histórico de este entregable."
              : "Ninguna empresa tiene configurado este entregable."}
          </p>
        )}
      </QueryState>
    </div>
  );
}
