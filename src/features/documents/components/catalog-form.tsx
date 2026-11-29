"use client";
import { useState } from "react";

import { CheckboxField } from "@/components/molecules/checkbox-field";
import { FormField } from "@/components/molecules/form-field";
import { SelectField } from "@/components/molecules/select-field";
import {
  DOCUMENT_MODULES,
  MODULE_LABELS,
} from "@/domain/documents/constants/engine";
import { documentTypeInputSchema } from "@/domain/documents/contracts/document.schema";
import {
  EMPLOYMENT_STAGES,
  STAGE_LABELS,
} from "@/domain/workers/constants/workers";
import { FormActions } from "@/features/access/components/form-actions";
import type { SubmitEvent } from "@/features/access/types/access-ui.types";
import { parseForm, readForm } from "@/features/access/utils/form-data";
import { FormatFields } from "@/features/documents/components/format-fields";
import { useDocumentCommand } from "@/features/documents/hooks/use-document-command";
import type { CatalogFormProps } from "@/features/documents/types/document-ui.types";

export function CatalogForm({ item, onSaved, onCancel }: CatalogFormProps) {
  const command = useDocumentCommand();
  const [module, setModule] = useState(item?.module ?? "tributario");
  const [validation, setValidation] = useState<string | null>(null);
  async function submit(event: SubmitEvent) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const parsed = parseForm(documentTypeInputSchema, {
      ...readForm(event.currentTarget),
      module,
      category: String(data.get("category") ?? "").trim() || null,
      description: String(data.get("description") ?? "") || null,
      suggested_formats: data.getAll("suggested_formats"),
      active: data.has("active"),
      ...(item ? { id: item.id, expected_revision: item.revision } : {}),
    });
    setValidation(parsed.error);
    if (parsed.data && (await command.submit("SaveDocumentType", parsed.data)))
      onSaved();
  }
  return (
    <form
      className="space-y-5 rounded-xl border border-zinc-200 bg-white p-5"
      onSubmit={submit}
    >
      <p className="text-sm text-slate-600">
        Define cómo se identifica el documento y qué formatos se sugieren al
        configurar su entrega.
      </p>
      <fieldset className="space-y-4" disabled={command.busy}>
        <FormField
          defaultValue={item?.name}
          id="document-name"
          label="Nombre del documento"
          maxLength={150}
          name="name"
          required
        />
        <SelectField
          value={module}
          onChange={(event) => {
            const selectedModule = DOCUMENT_MODULES.find(
              (value) => value === event.target.value,
            );
            if (selectedModule) setModule(selectedModule);
          }}
          disabled={Boolean(item)}
          id="document-module"
          label="Módulo documental"
          name="module"
        >
          {DOCUMENT_MODULES.map((module) => (
            <option key={module} value={module}>
              {MODULE_LABELS[module]}
            </option>
          ))}
        </SelectField>
        <FormField
          defaultValue={item?.code}
          id="document-code"
          label="Código del documento"
          hint="Identificador dentro del módulo. Por ejemplo, laboral_planilla."
          maxLength={60}
          name="code"
          required
        />
        <FormField
          defaultValue={item?.description ?? ""}
          id="document-description"
          label="Descripción"
          maxLength={1000}
          name="description"
        />
        {module === "laboral_trabajador" ? (
          <SelectField
            required
            defaultValue={item?.category ?? ""}
            id="document-stage"
            label="Etapa del trabajador"
            name="category"
          >
            <option value="" disabled>
              Seleccionar etapa
            </option>
            {EMPLOYMENT_STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {STAGE_LABELS[stage]}
              </option>
            ))}
            <option value="any">Todas las etapas</option>
            {item?.category &&
              item.category !== "any" &&
              !EMPLOYMENT_STAGES.some((stage) => stage === item.category) && (
                <option value={item.category}>
                  Categoría existente ({item.category})
                </option>
              )}
          </SelectField>
        ) : (
          <FormField
            defaultValue={item?.category ?? ""}
            id="document-category"
            label="Categoría (opcional)"
            maxLength={100}
            name="category"
          />
        )}
        <FormatFields
          name="suggested_formats"
          selected={item?.suggested_formats}
        />
        <CheckboxField
          defaultChecked={item?.active ?? true}
          id="document-active"
          label="Tipo habilitado para nuevos entregables"
          name="active"
        />
      </fieldset>
      <FormActions
        busy={command.busy}
        error={validation ?? command.error}
        onCancel={onCancel}
      />
    </form>
  );
}
