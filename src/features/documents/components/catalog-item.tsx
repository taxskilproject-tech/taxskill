"use client";
import Link from "next/link";

import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { FOCUS_RING } from "@/components/constants/control-styles";
import { MODULE_LABELS } from "@/domain/documents/constants/engine";
import { DocumentLifecycle } from "@/features/documents/components/document-lifecycle";
import type { CatalogItemProps } from "@/features/documents/types/document-ui.types";

export function CatalogItem({
  item,
  onEdit,
  onViewCompanies,
}: CatalogItemProps) {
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
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="min-w-0 text-sm font-semibold wrap-break-word">
            {item.name}
          </h3>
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
        </div>
        <p className="text-xs text-slate-600">
          {MODULE_LABELS[item.module]} ·{" "}
          {item.suggested_formats.join(", ").toUpperCase()}
        </p>
        <p className="text-xs text-slate-600">
          {companyCount === 0
            ? "Sin uso por empresas"
            : `Configurado en ${companyCount} ${companyCount === 1 ? "empresa" : "empresas"}`}
        </p>
        {item.deleted_at && (
          <p className="text-xs text-slate-600">
            Código {item.code}
            {item.deletion_reason ? ` · ${item.deletion_reason}` : ""}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {item.deleted_at ? (
          <DocumentLifecycle
            deleted
            entity="document_types"
            id={item.id}
            revision={item.revision}
          />
        ) : (
          <Button
            aria-label={`Editar ${item.name}`}
            onClick={onEdit}
            variant="secondary"
          >
            Editar
          </Button>
        )}
        <button
          aria-label={`Ver empresas de ${item.name}`}
          className={`min-h-11 rounded-md px-2 text-sm font-medium text-blue-800 underline underline-offset-4 ${FOCUS_RING}`}
          onClick={onViewCompanies}
          type="button"
        >
          Ver empresas
        </button>
        {!item.deleted_at && (
          <Link
            href={templateUrl}
            className={`inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-blue-800 underline underline-offset-4 ${FOCUS_RING}`}
            aria-label={`Ver ${item.name} en plantillas`}
          >
            Ver en plantillas
          </Link>
        )}
      </div>
    </article>
  );
}
