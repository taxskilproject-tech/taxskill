"use client";
import Link from "next/link";
import { useState } from "react";
import { z } from "zod";

import { Button } from "@/components/atoms/button";
import { SidePanel } from "@/components/organisms/side-panel";
import { catalogRowSchema } from "@/domain/documents/contracts/document.schema";
import { Pagination } from "@/features/access/components/pagination";
import { QueryState } from "@/features/access/components/query-state";
import { CatalogForm } from "@/features/documents/components/catalog-form";
import {
  CatalogItem,
  CatalogItemDetail,
} from "@/features/documents/components/catalog-item";
import { ConfigurationFilters } from "@/features/documents/components/configuration-filters";
import { ImportCatalogControl } from "@/features/documents/components/import-catalog-control";
import { useConfigurationFilters } from "@/features/documents/hooks/use-configuration-filters";
import { useDocumentQuery } from "@/features/documents/hooks/use-document-query";

const catalogSchema = z.object({
  rows: z.array(catalogRowSchema),
  count: z.number(),
});
export function CatalogPanel() {
  const [editing, setEditing] = useState(false);
  const [selectedId, setSelectedId] = useState<string>();
  const filters = useConfigurationFilters("catalog");
  const { page, setPage } = filters;
  const query = useDocumentQuery("catalog", filters.input, catalogSchema);
  const selected = query.data?.rows.find((item) => item.id === selectedId);
  function closePanel() {
    setSelectedId(undefined);
    setEditing(false);
  }
  const isEmptyCatalog =
    query.data?.count === 0 &&
    !filters.query &&
    !filters.module &&
    !filters.active &&
    !filters.deleted;
  return (
    <section className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Catálogo de entregables</h2>
          <p className="text-sm text-slate-600">
            Tipos de documentos disponibles en el estudio.
          </p>
        </div>
        <Button
          onClick={() => {
            setSelectedId(undefined);
            setEditing(true);
          }}
        >
          Crear tipo de documento
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 rounded-lg border border-blue-100 bg-blue-50 px-3 text-sm text-blue-950">
        <p>
          Consulta qué se pide por régimen o revisa una empresa ya registrada.
        </p>
        <Link
          className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
          href="/configuracion?tab=plantillas"
        >
          Abrir plantillas
        </Link>
        <Link
          className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
          href="/configuracion?tab=reglas"
        >
          Ver entregables por empresa
        </Link>
      </div>
      <ConfigurationFilters
        filters={filters}
        resource="catalog"
        busy={query.isFetching}
      />
      {(editing || selected) && (
        <SidePanel
          title={
            !editing && selected
              ? selected.name
              : selected
                ? "Editar tipo de documento"
                : "Crear tipo de documento"
          }
          onClose={closePanel}
        >
          {editing ? (
            <CatalogForm
              item={selected}
              key={selected?.id ?? "new"}
              onCancel={closePanel}
              onSaved={closePanel}
            />
          ) : (
            selected && (
              <CatalogItemDetail
                item={selected}
                onInspect={() => setEditing(true)}
              />
            )
          )}
        </SidePanel>
      )}
      <QueryState
        error={query.error}
        loading={query.isPending}
        onRetry={() => {
          void query.refetch();
        }}
        retrying={query.isFetching}
      >
        <div className="space-y-1">
          <Pagination
            count={query.data?.count ?? 0}
            onPage={setPage}
            page={page}
          />
          {query.data?.rows.map((item) => (
            <CatalogItem
              item={item}
              key={item.id}
              onInspect={() => setSelectedId(item.id)}
            />
          ))}
          {isEmptyCatalog && <ImportCatalogControl />}
          {query.data?.count === 0 && !isEmptyCatalog && (
            <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">
              No hay tipos que coincidan. Prueba otro nombre o cambia los
              filtros.
            </p>
          )}
          <Pagination
            count={query.data?.count ?? 0}
            onPage={setPage}
            page={page}
          />
        </div>
      </QueryState>
      {!isEmptyCatalog && query.data && (
        <details>
          <summary className="min-h-11 cursor-pointer py-3 text-sm text-blue-800">
            Importar tipos del catálogo inicial
          </summary>
          <ImportCatalogControl />
        </details>
      )}
    </section>
  );
}
