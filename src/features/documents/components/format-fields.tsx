import { CheckboxField } from "@/components/molecules/checkbox-field";
import { FILE_FORMATS } from "@/domain/documents/constants/documents";
import type { FormatFieldsProps } from "@/features/documents/types/document-ui.types";

function validateFormats(event: FormEvent<HTMLFieldSetElement>) {
  const choices = Array.from(
    event.currentTarget.querySelectorAll<HTMLInputElement>(
      'input[type="checkbox"]',
    ),
  );
  const hasFormat = choices.some((choice) => choice.checked);
  choices[0]?.setCustomValidity(
    hasFormat ? "" : "Selecciona al menos un formato para este archivo.",
  );
}

export function FormatFields({
  name,
  selected = ["pdf"],
  disabled = false,
  compact = false,
}: FormatFieldsProps) {
  return (
    <fieldset
      className={compact ? "space-y-0" : "space-y-2"}
      disabled={disabled}
      onChange={compact ? validateFormats : undefined}
    >
      <legend className="text-sm font-medium">Formatos permitidos</legend>
      <div
        className={
          compact
            ? "grid grid-cols-3 gap-x-1 min-[375px]:grid-cols-4"
            : "grid grid-cols-2 gap-x-4 sm:grid-cols-4"
        }
      >
        {FILE_FORMATS.map((format) => (
          <CheckboxField
            defaultChecked={selected.includes(format)}
            id={`${name}-${format}`}
            key={format}
            label={format.toUpperCase()}
            name={name}
            value={format}
          />
        ))}
      </div>
    </fieldset>
  );
}
import type { FormEvent } from "react";
