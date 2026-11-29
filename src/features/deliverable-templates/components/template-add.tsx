import { useState } from "react";
import { z } from "zod";

import { Button } from "@/components/atoms/button";
import { FeedbackMessage } from "@/components/molecules/feedback-message";
import { MODULE_LABELS } from "@/domain/documents/constants/engine";
import { catalogRowSchema } from "@/domain/documents/contracts/document.schema";
import { Pagination } from "@/features/access/components/pagination";
import { QueryState } from "@/features/access/components/query-state";
import type { TemplateAddProps } from "@/features/deliverable-templates/types/template-ui.types";
import { CatalogSearch } from "@/features/documents/components/catalog-search";
import { useDocumentQuery } from "@/features/documents/hooks/use-document-query";

const listSchema = z.object({
  rows: z.array(catalogRowSchema),
  count: z.number(),
});
export function TemplateAdd({
  items,
  busy,
  error,
  onAdd,
  initialQuery = "",
}: TemplateAddProps) {
  const [addingId, setAddingId] = useState<string | null>(null);
  const [q, setQuery] = useState(initialQuery);
  const [page, setPage] = useState(1);
  const query = useDocumentQuery(
    "catalog",
    { q, page, active: true },
    listSchema,
  );
  return (
    <div className="space-y-3">
      <p className="text-sm">
        Busca el documento que quieres pedir. Después podrás indicar su
        frecuencia y plazo en el módulo correspondiente.
      </p>
      {error && <FeedbackMessage kind="error">{error}</FeedbackMessage>}
      <CatalogSearch
        initialQuery={initialQuery}
        busy={query.isFetching}
        onSearch={(value) => {
          setQuery(value);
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
        {query.data?.rows.map((item) => {
          const existing = items.find((current) => current.code === item.code);
          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 border-b border-slate-100 py-2"
            >
              <div className="min-w-0 text-sm">
                <p className="font-medium">{item.name}</p>
                <p className="text-slate-600">{MODULE_LABELS[item.module]}</p>
              </div>
              <Button
                loading={busy && addingId === item.id}
                loadingText="Agregando entregable…"
                disabled={busy || Boolean(existing)}
                onClick={() => {
                  setAddingId(item.id);
                  onAdd(item);
                }}
                variant="secondary"
              >
                {existing
                  ? existing.included
                    ? "Ya incluido"
                    : "Excluido en plantilla"
                  : "Agregar"}
              </Button>
            </div>
          );
        })}
        {query.data?.count === 0 && (
          <p className="text-sm text-slate-600">
            No se encontraron documentos disponibles con esa búsqueda.
          </p>
        )}
        <Pagination
          count={query.data?.count ?? 0}
          page={page}
          onPage={setPage}
        />
      </QueryState>
    </div>
  );
}
