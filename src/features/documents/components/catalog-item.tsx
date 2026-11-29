"use client";
import Link from "next/link";

import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { MODULE_LABELS } from "@/domain/documents/constants/engine";
import { CatalogUsage } from "@/features/deliverable-templates/components/catalog-usage";
import { DocumentLifecycle } from "@/features/documents/components/document-lifecycle";
import type { CatalogItemProps } from "@/features/documents/types/document-ui.types";

export function CatalogItem({ item, onInspect }: CatalogItemProps) {
  const companyCount = item.usage?.count ?? 0;
  const templateUrl =
    "/configuracion?" +
    new URLSearchParams({
      tab: "plantillas",
      templateModule: item.module,
      templateQuery: item.name,
    });
  return (
    <article className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 sm:flex-nowrap">
      <div className="min-w-0 grow">
        <h3 className="text-sm font-semibold">{item.name}</h3>
        <p className="text-xs text-slate-600">
          {MODULE_LABELS[item.module]} ·{" "}
          {item.suggested_formats.join(", ").toUpperCase()}
        </p>
        <p className="text-xs text-slate-600">
          {companyCount === 0
            ? "Sin uso por empresas"
            : `Configurado en ${companyCount} ${companyCount === 1 ? "empresa" : "empresas"}`}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="shrink-0">
          <Badge
            tone={
              item.deleted_at ? "neutral" : item.active ? "success" : "warning"
            }
          >
            {item.deleted_at
              ? "Eliminado"
              : item.active
                ? "Disponible"
                : "Pausado"}
          </Badge>
        </span>
        {!item.deleted_at && (
          <Link
            href={templateUrl}
            className="inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-blue-800 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-blue-600"
            aria-label={`Ver ${item.name} en plantillas`}
          >
            Ver en plantillas
          </Link>
        )}
        <Button
          variant="secondary"
          onClick={onInspect}
          aria-label={`Ver uso de ${item.name}`}
        >
          Ver uso
        </Button>
      </div>
    </article>
  );
}

export function CatalogItemDetail({
  item,
  onInspect: onEdit,
}: CatalogItemProps) {
  return (
    <div>
      <p className="text-sm text-slate-600">
        {MODULE_LABELS[item.module]} · Formatos sugeridos{" "}
        {item.suggested_formats.join(", ").toUpperCase()}
      </p>
      <CatalogUsage id={item.id} />
      {!item.deleted_at && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button onClick={onEdit} variant="secondary">
            Editar tipo
          </Button>
        </div>
      )}
      <details className="mt-4">
        <summary className="min-h-11 cursor-pointer py-3 text-sm">
          Código, historial y restauración
        </summary>
        <p className="mb-3 text-sm text-slate-600">Código {item.code}</p>
        {item.deletion_reason && (
          <p className="mb-3 text-sm">{item.deletion_reason}</p>
        )}
        <DocumentLifecycle
          deleted={Boolean(item.deleted_at)}
          entity="document_types"
          id={item.id}
          revision={item.revision}
        />
      </details>
    </div>
  );
}
