import { FormField } from "@/components/molecules/form-field";
import { FileSizeField } from "@/features/documents/components/file-size-field";
import { FormatFields } from "@/features/documents/components/format-fields";
import type { SlotFieldsProps } from "@/features/documents/types/document-ui.types";
import { slotFileSummary } from "@/features/documents/utils/slot-file-summary";

export function SlotFields({
  position,
  maximum,
  spec,
  compact = false,
  onSummaryChange,
}: SlotFieldsProps) {
  const summary = slotFileSummary(position, spec);
  function updateSummary(event: FormEvent<HTMLFieldSetElement>) {
    if (
      !(event.target instanceof HTMLInputElement) ||
      event.target.type === "number"
    )
      return;
    const label =
      event.currentTarget.querySelector<HTMLInputElement>(`#slot-${position}`)
        ?.value ?? "";
    const formats = Array.from(
      event.currentTarget.querySelectorAll<HTMLInputElement>(
        'input[type="checkbox"]:checked',
      ),
      (option) => option.value,
    );
    onSummaryChange?.({ label, formats });
  }
  return (
    <fieldset
      onChange={onSummaryChange ? updateSummary : undefined}
      className={
        compact
          ? "space-y-2"
          : "space-y-4 rounded-lg border border-zinc-200 p-4"
      }
    >
      <legend className={compact ? "sr-only" : "px-2 text-sm font-medium"}>
        Archivo requerido {position}
      </legend>
      <div
        className={
          compact
            ? "grid grid-cols-[minmax(0,1fr)_6.75rem] items-end gap-2"
            : "space-y-4"
        }
      >
        <FormField
          defaultValue={summary.label}
          id={`slot-${position}`}
          label={
            compact ? "Nombre del archivo" : "Nombre del archivo requerido"
          }
          maxLength={120}
          name={`slot_label_${position}`}
          required
        />
        <FileSizeField
          defaultValue={spec?.max_file_bytes ?? maximum}
          id={`slot-max-${position}`}
          label={compact ? "Máximo" : "Tamaño máximo"}
          maximum={maximum}
          name={`slot_max_${position}`}
        />
      </div>
      <input
        name={`slot_code_${position}`}
        type="hidden"
        value={spec?.position_code ?? `file_${position}`}
      />
      <input
        name={`slot_order_${position}`}
        type="hidden"
        value={spec?.display_order ?? position}
      />
      <FormatFields
        compact={compact}
        name={`slot_formats_${position}`}
        selected={summary.formats}
      />
    </fieldset>
  );
}
import type { FormEvent } from "react";
