import { CheckboxField } from "@/components/molecules/checkbox-field";
import { FormField } from "@/components/molecules/form-field";
import { SelectField } from "@/components/molecules/select-field";
import {
  MAX_CONFIGURED_FILE_BYTES,
  PRIORITY_LABELS,
} from "@/domain/documents/constants/engine";
import { FileSizeField } from "@/features/documents/components/file-size-field";
import type {
  RuleMetadataProps,
  RulePriorityProps,
} from "@/features/documents/types/engine-ui.types";

export function RulePriorityField({ rule }: RulePriorityProps) {
  return (
    <SelectField
      defaultValue={rule?.configuration.priority ?? "media"}
      id="rule-priority"
      label="Prioridad"
      name="priority"
    >
      {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </SelectField>
  );
}

export function RuleMetadataFields({
  rule,
  maximum,
  onMaximum,
}: RuleMetadataProps) {
  return (
    <fieldset className="rounded-lg border border-slate-200 p-3">
      <legend className="px-1 text-sm font-semibold">
        Detalle y cumplimiento
      </legend>
      <div className="grid items-end gap-2 sm:grid-cols-[minmax(0,1fr)_12rem]">
        <FormField
          defaultValue={rule?.description ?? ""}
          id="rule-description"
          label="Descripción (opcional)"
          maxLength={1000}
          name="description"
        />
        <FileSizeField
          id="rule-maximum"
          label="Límite por archivo"
          maximum={MAX_CONFIGURED_FILE_BYTES}
          name="max_file_bytes"
          onChange={onMaximum}
          value={maximum}
        />
      </div>
      <CheckboxField
        defaultChecked={rule?.configuration.is_required ?? true}
        id="rule-required"
        label="Cuenta para el cumplimiento documental"
        name="is_required"
      />
    </fieldset>
  );
}
