import { useState } from "react";

import { FormActions } from "@/features/access/components/form-actions";
import type { SubmitEvent } from "@/features/access/types/access-ui.types";
import type { TemplateDeadlinesProps } from "@/features/deliverable-templates/types/template-ui.types";
import { DeadlineFields } from "@/features/documents/components/deadline-fields";

export function TemplateDeadlines({
  items,
  busy,
  error,
  onSave,
  onCancel,
}: TemplateDeadlinesProps) {
  const [validation, setValidation] = useState<string>();
  async function submit(event: SubmitEvent) {
    event.preventDefault();
    const raw = new FormData(event.currentTarget).get("deadline_offset_days");
    const days = Number(raw);
    if (
      raw === null ||
      raw === "" ||
      !Number.isInteger(days) ||
      Math.abs(days) > 366
    ) {
      setValidation("Elige cuándo vence e indica una cantidad válida de días.");
      return;
    }
    setValidation(undefined);
    await onSave(days);
  }
  return (
    <form className="space-y-4" onSubmit={submit}>
      <p className="text-sm text-slate-700">
        Guarda un plazo común para estos {items.length} entregables sin plazo.
        El vencimiento se calcula desde el cierre de cada periodo.
      </p>
      <ul className="max-h-44 list-disc space-y-1 overflow-auto rounded-lg border border-slate-200 bg-white py-3 pr-3 pl-8 text-sm">
        {items.map((item) => (
          <li key={item.code}>{item.name}</li>
        ))}
      </ul>
      <fieldset disabled={busy}>
        <DeadlineFields initial={null} eventual={false} allowIncomplete />
      </fieldset>
      <FormActions
        busy={busy}
        error={validation ?? error}
        label="Guardar plazos en plantilla"
        loadingText="Guardando plazos…"
        onCancel={onCancel}
      />
    </form>
  );
}
