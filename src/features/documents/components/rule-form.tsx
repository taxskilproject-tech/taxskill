"use client";

import { useState } from "react";

import { FeedbackMessage } from "@/components/molecules/feedback-message";
import { FormField } from "@/components/molecules/form-field";
import { SidePanel } from "@/components/organisms/side-panel";
import { MODULE_LABELS } from "@/domain/documents/constants/engine";
import { FormActions } from "@/features/access/components/form-actions";
import { FormSteps } from "@/features/access/components/form-steps";
import { CatalogForm } from "@/features/documents/components/catalog-form";
import { RuleCatalogPicker } from "@/features/documents/components/rule-catalog-picker";
import { RuleDestinationFields } from "@/features/documents/components/rule-destination-fields";
import { RuleFinalFields } from "@/features/documents/components/rule-final-fields";
import { RuleScheduleFields } from "@/features/documents/components/rule-schedule-fields";
import { useRuleForm } from "@/features/documents/hooks/use-rule-form";
import type { RuleFormProps } from "@/features/documents/types/document-ui.types";

const RULE_STEPS = [
  "Documento",
  "Inicio, plazo y archivos",
  "Responsable y guardado",
];

export function RuleForm(props: RuleFormProps) {
  const { rule, onSaved } = props;
  const {
    command,
    companyId,
    form,
    frequency,
    maximum,
    module,
    modules,
    selectedType,
    selectStep,
    selectType,
    setCompanyId,
    setFrequency,
    setMaximum,
    setModule,
    steps,
    submit,
    validation,
  } = useRuleForm(props);
  const [newTypeName, setNewTypeName] = useState<string>();
  const lastStep = steps.step === RULE_STEPS.length - 1;

  return (
    <>
      <form
        className="space-y-5 rounded-xl border border-zinc-200 bg-white p-4 sm:p-5"
        noValidate
        onSubmit={submit}
        ref={form}
      >
        <FormSteps
          busy={command.busy}
          labels={RULE_STEPS}
          step={steps.step}
          onSelect={selectStep}
          onNext={() => selectStep(steps.step + 1)}
          onBack={steps.back}
        />
        <fieldset className="space-y-6" disabled={command.busy}>
          <input
            name="document_type_id"
            type="hidden"
            value={selectedType?.id ?? rule?.document_type_id ?? ""}
          />
          <div
            data-form-step="0"
            hidden={steps.step !== 0}
            className="space-y-4"
          >
            <RuleDestinationFields
              companyId={companyId}
              module={module}
              modules={modules}
              onCompany={setCompanyId}
              onModule={setModule}
              rule={rule}
            />
            {!rule && companyId && modules.length > 0 && (
              <RuleCatalogPicker
                companyId={companyId}
                key={`${companyId}:${module}`}
                module={module}
                onCreate={setNewTypeName}
                onSelect={selectType}
                selected={selectedType}
              />
            )}
            {(rule || selectedType) && (
              <FormField
                defaultValue={rule?.title ?? selectedType?.name}
                id="rule-title"
                key={selectedType?.id ?? rule?.id}
                label="Nombre del entregable en la empresa"
                maxLength={150}
                name="title"
                required
              />
            )}
            {validation && (
              <FeedbackMessage kind="error">{validation}</FeedbackMessage>
            )}
          </div>
          <div
            data-form-step="1"
            hidden={steps.step !== 1}
            className="space-y-4"
          >
            <RuleScheduleFields
              companyId={companyId}
              frequency={frequency}
              maximum={maximum}
              module={module}
              rule={rule}
              selectedType={selectedType}
              setFrequency={setFrequency}
              setMaximum={setMaximum}
            />
          </div>
          <div data-form-step="2" hidden={!lastStep} className="space-y-4">
            <RuleFinalFields
              companyId={companyId}
              module={module}
              rule={rule}
              form={form}
              summary={steps.summary}
            />
          </div>
        </fieldset>
        {lastStep && (
          <FormActions
            busy={command.busy}
            error={validation ?? command.error}
            label={rule ? "Guardar nueva versión" : "Guardar entregable"}
            onCancel={onSaved}
          />
        )}
      </form>
      {newTypeName !== undefined && (
        <SidePanel
          title="Crear tipo de documento"
          onClose={() => setNewTypeName(undefined)}
        >
          <p className="mb-3 text-sm text-slate-600">
            Se guardará en el catálogo del estudio, en {MODULE_LABELS[module]},
            y quedará seleccionado para este entregable.
          </p>
          <CatalogForm
            quick={{ module: module, name: newTypeName }}
            onCancel={() => setNewTypeName(undefined)}
            onSaved={(choice) => {
              selectType(choice);
              setNewTypeName(undefined);
            }}
          />
        </SidePanel>
      )}
    </>
  );
}
