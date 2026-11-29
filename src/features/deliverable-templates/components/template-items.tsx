import { useState } from "react";

import { Button } from "@/components/atoms/button";
import { FormField } from "@/components/molecules/form-field";
import { SelectField } from "@/components/molecules/select-field";
import {
  DOCUMENT_MODULES,
  MODULE_LABELS,
} from "@/domain/documents/constants/engine";
import { usePresentation } from "@/features/access/hooks/use-presentation";
import { TemplateDocumentGroup } from "@/features/deliverable-templates/components/template-document-group";
import type { TemplateItemsProps } from "@/features/deliverable-templates/types/template-ui.types";
import { templateItemGroups } from "@/features/deliverable-templates/utils/template-presentation";

export function TemplateItems({
  items,
  issues,
  onEdit,
  onSetDeadlines,
  onAdd,
}: TemplateItemsProps) {
  const [module, setModule] = usePresentation(
    "templateModule",
    "",
    DOCUMENT_MODULES,
  );
  const [initialQuery, clearInitialQuery] = usePresentation(
    "templateQuery",
    "",
  );
  const [search, setSearch] = useState<string>();
  const [pending, setPending] = useState(false);
  const term = (search ?? initialQuery).trim().toLocaleLowerCase("es");
  const messages = new Map(issues.map(({ code, message }) => [code, message]));
  const groups = templateItemGroups(items).filter(
    (group) => !module || group.module === module,
  );
  const results = groups
    .map((group) => ({
      group,
      visible: group.items.filter(
        (item) =>
          (!pending || messages.has(item.code)) &&
          `${item.name} ${item.code}`.toLocaleLowerCase("es").includes(term),
      ),
    }))
    .filter(({ visible }) => visible.length > 0);
  const resultCount = results.reduce(
    (count, row) => count + row.visible.length,
    0,
  );

  function clearFilters() {
    setSearch("");
    setPending(false);
    if (module) setModule("");
    else if (initialQuery) clearInitialQuery("");
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 rounded-lg border border-slate-200 bg-white p-3 lg:grid-cols-[minmax(0,1fr)_minmax(11rem,auto)_auto_auto]">
        <div className="col-span-full min-w-0 lg:col-span-1">
          <FormField
            id="template-search"
            label="Buscar en la plantilla"
            type="search"
            maxLength={150}
            value={search ?? initialQuery}
            placeholder="Planilla, PDT, boleta…"
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <SelectField
          id="template-module"
          label="Módulo"
          value={module}
          onChange={(event) => setModule(event.target.value)}
        >
          <option value="">Todos los módulos</option>
          {DOCUMENT_MODULES.map((id) => (
            <option key={id} value={id}>
              {MODULE_LABELS[id]}
            </option>
          ))}
        </SelectField>
        <Button
          className="px-2"
          aria-pressed={pending}
          variant={pending ? "primary" : "secondary"}
          onClick={() => setPending(!pending)}
        >
          Solo pendientes
        </Button>
        <Button
          className="col-span-full justify-self-start lg:col-span-1"
          variant="secondary"
          onClick={() => onAdd(search ?? initialQuery)}
        >
          Agregar documento
        </Button>
      </div>
      <p className="text-sm text-slate-600" role="status">
        {resultCount} {resultCount === 1 ? "documento" : "documentos"}
      </p>
      {results.length > 1 && (
        <nav
          className="flex flex-wrap gap-x-4"
          aria-label="Ir a un grupo de documentos"
        >
          {results.map(({ group }) => (
            <a
              key={group.id}
              href={`#template-group-${group.id}`}
              className="inline-flex min-h-11 items-center text-sm font-medium text-blue-800 underline underline-offset-4"
            >
              {group.shortLabel}
            </a>
          ))}
        </nav>
      )}
      {results.length === 0 && (
        <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-4 text-sm">
          <p>
            {items.length === 0
              ? "Todavía no hay documentos en esta plantilla."
              : "No hay documentos con estos filtros."}
          </p>
          {items.length > 0 && (
            <Button variant="secondary" onClick={clearFilters}>
              Limpiar filtros
            </Button>
          )}
        </div>
      )}
      {results.map(({ group, visible }) => (
        <TemplateDocumentGroup
          key={group.id}
          group={group}
          visible={visible}
          messages={messages}
          onEdit={onEdit}
          onSetDeadlines={onSetDeadlines}
        />
      ))}
    </div>
  );
}
