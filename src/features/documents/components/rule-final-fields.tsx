import { CheckboxField } from "@/components/molecules/checkbox-field";
import { DraftSummary } from "@/features/documents/components/draft-summary";
import { RulePreview } from "@/features/documents/components/rule-preview";
import { RuleResponsibilityFields } from "@/features/documents/components/rule-responsibility-fields";
import type { RuleFinalProps } from "@/features/documents/types/engine-ui.types";

export function RuleFinalFields({
  companyId,
  form,
  module,
  rule,
  summary,
}: RuleFinalProps) {
  return (
    <>
      <DraftSummary data={summary} />
      <RuleResponsibilityFields
        companyId={companyId}
        module={module}
        rule={rule}
      />
      <div>
        <CheckboxField
          defaultChecked={rule?.active ?? false}
          id="rule-active"
          label="Activar al guardar"
          name="active"
        />
        <p className="text-sm text-slate-600">
          Para activarlo se requiere un responsable con permiso de carga. Si
          dejas la casilla sin marcar, se guarda como borrador.
        </p>
      </div>
      <RulePreview form={form} />
    </>
  );
}
