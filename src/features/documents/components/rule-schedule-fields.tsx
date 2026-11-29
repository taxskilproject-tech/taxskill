import { RecurrenceFields } from "@/features/documents/components/recurrence-fields";
import { RuleConditionsFields } from "@/features/documents/components/rule-conditions-fields";
import {
  RuleMetadataFields,
  RulePriorityField,
} from "@/features/documents/components/rule-metadata-fields";
import { RuleSlots } from "@/features/documents/components/rule-slots";
import { RuleStartFields } from "@/features/documents/components/rule-start-fields";
import type { RuleScheduleProps } from "@/features/documents/types/engine-ui.types";
import { defaultCatalogFiles } from "@/features/documents/utils/catalog-choice";

export function RuleScheduleFields({
  companyId,
  frequency,
  maximum,
  module,
  rule,
  selectedType,
  setFrequency,
  setMaximum,
}: RuleScheduleProps) {
  const slots =
    rule?.configuration.deliverable_specs ??
    (selectedType && defaultCatalogFiles(selectedType, maximum));
  return (
    <div className="space-y-3">
      <div className="grid items-start gap-3 md:grid-cols-2">
        <section
          aria-label="Configuración de entrega"
          className="min-w-0 space-y-3 rounded-lg border border-slate-200 p-3"
        >
          <h3 className="font-semibold">Configuración de entrega</h3>
          <div className="grid grid-cols-2 items-start gap-2">
            <div className="min-w-0">
              <RuleStartFields compact companyId={companyId} rule={rule} />
            </div>
            <RulePriorityField rule={rule} />
          </div>
          <RecurrenceFields
            compact
            configuration={rule?.configuration}
            frequency={frequency}
            onFrequency={setFrequency}
          />
          <RuleConditionsFields
            configuration={rule?.configuration}
            frequency={frequency}
            initialStage={selectedType?.category ?? undefined}
            key={`${rule?.id ?? selectedType?.id}:${module}:${frequency}`}
            module={module}
          />
        </section>
        <RuleSlots
          compact
          key={rule?.id ?? selectedType?.id}
          maximum={maximum}
          slots={slots}
        />
      </div>
      <RuleMetadataFields
        maximum={maximum}
        onMaximum={setMaximum}
        rule={rule}
      />
    </div>
  );
}
