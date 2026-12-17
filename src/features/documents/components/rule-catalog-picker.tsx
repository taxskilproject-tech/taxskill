import { useEffect, useRef, useState } from "react";
import { z } from "zod";

import { Button } from "@/components/atoms/button";
import { documentAppliesToProfile } from "@/domain/company-profile/utils/profile";
import { catalogRowSchema } from "@/domain/documents/contracts/document.schema";
import { Pagination } from "@/features/access/components/pagination";
import { QueryState } from "@/features/access/components/query-state";
import { useWorkspace } from "@/features/auth/providers/workspace-context";
import { CatalogSearch } from "@/features/documents/components/catalog-search";
import { useDocumentQuery } from "@/features/documents/hooks/use-document-query";
import type { RuleCatalogPickerProps } from "@/features/documents/types/document-ui.types";

const catalogSchema = z.object({
  rows: z.array(catalogRowSchema),
  count: z.number(),
});

export function RuleCatalogPicker({
  companyId,
  module,
  selected,
  onSelect,
  onCreate,
}: RuleCatalogPickerProps) {
  const { context } = useWorkspace();
  const profile = context.companies.find(
    (item) => item.id === companyId,
  )?.documentary_profile;
  const [query, setQuery] = useState("");
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const selection = useRef<HTMLDivElement>(null);
  const catalog = useDocumentQuery(
    "catalog",
    { page, q: query, active: true, module, company_id: companyId },
    catalogSchema,
    !selected,
  );
  useEffect(() => {
    if (selected) selection.current?.focus();
  }, [selected]);
  if (selected)
    return (
      <div
        ref={selection}
        tabIndex={-1}
        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 focus-visible:outline-2 focus-visible:outline-blue-600"
      >
        <div className="min-w-0">
          <p className="text-xs text-slate-600">
            Tipo de documento seleccionado
          </p>
          <p className="text-sm font-semibold wrap-break-word">
            {selected.name}
          </p>
        </div>
        <Button onClick={() => onSelect(undefined)} variant="secondary">
          Cambiar tipo
        </Button>
      </div>
    );
  const rows =
    catalog.data?.rows.filter(
      (item) =>
        item.module === module &&
        item.active &&
        !item.deleted_at &&
        documentAppliesToProfile(profile, item.code, item.module),
    ) ?? [];
  return (
    <section aria-label="Elegir tipo de documento" className="space-y-3">
      <CatalogSearch
        busy={catalog.isFetching}
        initialQuery={searchText}
        onChange={setSearchText}
        onSearch={(value) => {
          setQuery(value.trim());
          setPage(1);
        }}
      />
      <QueryState
        error={catalog.error}
        loading={catalog.isPending}
        retrying={catalog.isFetching}
        onRetry={() => {
          void catalog.refetch();
        }}
      >
        {rows.length > 0 ? (
          <ul
            aria-label="Tipos disponibles"
            className="max-h-52 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200"
          >
            {rows.map((item) => (
              <li key={item.id}>
                <button
                  aria-label={`Elegir ${item.name}`}
                  className="flex min-h-11 w-full flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-2 text-left text-sm hover:bg-blue-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-60"
                  disabled={catalog.isFetching}
                  onClick={() => onSelect(item)}
                  type="button"
                >
                  <span className="font-medium">{item.name}</span>
                  <span className="text-xs font-medium text-blue-800">
                    Elegir
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-lg border border-slate-200 p-3 text-sm text-slate-600">
            No hay tipos disponibles para esta búsqueda en el módulo.
          </p>
        )}
        {catalog.data && catalog.data.count > catalog.data.rows.length && (
          <Pagination count={catalog.data.count} onPage={setPage} page={page} />
        )}
      </QueryState>
      <div className="flex flex-wrap items-center gap-x-3">
        <p className="text-sm text-slate-600">¿No encuentras el documento?</p>
        <Button onClick={() => onCreate(searchText.trim())} variant="secondary">
          Crear tipo de documento
        </Button>
      </div>
    </section>
  );
}
