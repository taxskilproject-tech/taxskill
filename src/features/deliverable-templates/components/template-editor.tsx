import { useState } from "react";

import { CheckboxField } from "@/components/molecules/checkbox-field";
import { FeedbackMessage } from "@/components/molecules/feedback-message";
import { templateConfigurationSchema } from "@/domain/documents/contracts/template.schema";
import type { Frequency } from "@/domain/documents/types/engine.types";
import { FormActions } from "@/features/access/components/form-actions";
import type { SubmitEvent } from "@/features/access/types/access-ui.types";
import { invalidFormControl } from "@/features/access/utils/form-step-validation";
import type { TemplateEditorProps } from "@/features/deliverable-templates/types/template-ui.types";
import { RecurrenceFields } from "@/features/documents/components/recurrence-fields";
import { RuleSlots } from "@/features/documents/components/rule-slots";
import {
  readDeliverableSpecs,
  readRecurrenceForm,
} from "@/features/documents/utils/requirement-input";

export function TemplateEditor({
  item,
  issue,
  busy,
  error,
  onSave,
  onCancel,
}: TemplateEditorProps) {
  const [frequency, setFrequency] = useState<Frequency | null>(
    item.configuration.frequency,
  );
  const [validation, setValidation] = useState<string | null>(null);
  async function submit(event: SubmitEvent) {
    event.preventDefault();
    const invalid = invalidFormControl(event.currentTarget);
    if (invalid) {
      const section = invalid.closest("details");
      if (section) section.open = true;
      invalid.dispatchEvent(new CustomEvent("form-reveal", { bubbles: true }));
      requestAnimationFrame(() => {
        if (
          invalid instanceof HTMLInputElement ||
          invalid instanceof HTMLSelectElement
        )
          invalid.reportValidity();
      });
      return;
    }
    const data = new FormData(event.currentTarget);
    const specs = readDeliverableSpecs(data);
    const recurrence = readRecurrenceForm(data);
    const parsed = templateConfigurationSchema.safeParse({
      ...item.configuration,
      ...recurrence,
      frequency,
      deadline_offset_days: String(data.get("deadline_offset_days") ?? "")
        ? Number(data.get("deadline_offset_days"))
        : null,
      allowed_formats: [
        ...new Set(specs.flatMap((spec) => spec.allowed_formats)),
      ],
      deliverable_specs: specs,
    });
    if (!parsed.success) {
      setValidation(
        parsed.error.issues.map((issue) => issue.message).join(" · "),
      );
      return;
    }
    setValidation(null);
    await onSave({
      ...item,
      included: data.has("included"),
      configuration: parsed.data,
    });
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {issue && <FeedbackMessage kind="warning">{issue}</FeedbackMessage>}
      <fieldset disabled={busy} className="space-y-4">
        <CheckboxField
          id="template-included"
          name="included"
          label="Incluir este entregable en la plantilla"
          defaultChecked={item.included}
        />
        <RecurrenceFields
          frequency={frequency}
          onFrequency={setFrequency}
          configuration={item.configuration}
          allowIncomplete
        />
        <details
          className="rounded-lg border border-slate-200 px-3"
          open={
            item.configuration.deliverable_specs.length === 0 ||
            issue?.includes("archivos") ||
            undefined
          }
        >
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium">
            Archivos requeridos ({item.configuration.deliverable_specs.length})
          </summary>
          <div className="pb-3">
            <RuleSlots
              maximum={item.configuration.max_file_bytes}
              slots={item.configuration.deliverable_specs}
            />
          </div>
        </details>
      </fieldset>
      {validation && (
        <FeedbackMessage kind="error">{validation}</FeedbackMessage>
      )}
      <FormActions
        busy={busy}
        error={error}
        label="Guardar en plantilla"
        loadingText="Guardando entregable…"
        onCancel={onCancel}
      />
    </form>
  );
}
