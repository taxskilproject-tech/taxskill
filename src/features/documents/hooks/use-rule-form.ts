"use client";
import { useRef, useState } from "react";

import type {
  DocumentModule,
  Frequency,
} from "@/domain/documents/types/engine.types";
import { useFormSteps } from "@/features/access/hooks/use-form-steps";
import type { SubmitEvent } from "@/features/access/types/access-ui.types";
import { useWorkspace } from "@/features/auth/providers/workspace-context";
import { useDocumentCommand } from "@/features/documents/hooks/use-document-command";
import type {
  CatalogChoice,
  RuleFormProps,
} from "@/features/documents/types/document-ui.types";
import { availableDocumentModules } from "@/features/documents/utils/catalog-choice";
import { parseRequirementForm } from "@/features/documents/utils/requirement-input";

const LAST_RULE_STEP = 2;
export function useRuleForm({
  onSaved,
  rule,
  initialCompanyId,
  initialModule,
}: RuleFormProps) {
  const { context } = useWorkspace();
  const form = useRef<HTMLFormElement>(null);
  const [companyId, chooseCompany] = useState(
    rule?.company_id ??
      context.companies.find(
        (item) => item.id === initialCompanyId && item.status === "active",
      )?.id ??
      "",
  );
  const [preferredModule, chooseModule] = useState<DocumentModule>(
    rule?.module ?? initialModule ?? "tributario",
  );
  const profile = context.companies.find(
    (company) => company.id === companyId,
  )?.documentary_profile;
  const modules = availableDocumentModules(profile);
  const documentModule =
    rule?.module ??
    (modules.includes(preferredModule)
      ? preferredModule
      : (modules[0] ?? preferredModule));
  const [selectedType, setSelectedType] = useState<CatalogChoice>();
  const [frequency, setFrequency] = useState<Frequency>(
    rule?.configuration.frequency ?? "mensual",
  );
  const [maximum, setMaximum] = useState(
    rule?.configuration.max_file_bytes ??
      context.organization.settings.default_max_file_bytes,
  );
  const [validation, setValidation] = useState<string | null>(null);
  const command = useDocumentCommand();
  const steps = useFormSteps(form, LAST_RULE_STEP + 1);
  function setCompanyId(id: string) {
    chooseCompany(id);
    selectType(undefined);
  }
  function setModule(next: DocumentModule) {
    chooseModule(next);
    selectType(undefined);
  }
  function selectType(choice: CatalogChoice | undefined) {
    setSelectedType(choice);
    const eventStage =
      choice?.category === "ingreso" || choice?.category === "cese";
    setFrequency(eventStage ? "eventual" : "mensual");
    setValidation(null);
  }
  function selectStep(step: number) {
    if (step > 0 && !rule && !selectedType) {
      setValidation("Elige o crea un tipo de documento para continuar.");
      form.current
        ?.querySelector<HTMLElement>(
          companyId ? "#rule-catalog-search" : "#rule-company",
        )
        ?.focus();
      return;
    }
    steps.select(step);
  }
  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (steps.step < LAST_RULE_STEP) {
      selectStep(steps.step + 1);
      return;
    }
    if (!steps.validate()) return;
    const parsed = parseRequirementForm(
      new FormData(event.currentTarget),
      maximum,
      rule,
    );
    setValidation(
      parsed.success
        ? null
        : parsed.error.issues.map((issue) => issue.message).join(" · "),
    );
    if (
      parsed.success &&
      (await command.submit("ConfigureRequirement", parsed.data))
    )
      onSaved();
  }
  return {
    form,
    companyId,
    setCompanyId,
    module: documentModule,
    modules,
    setModule,
    frequency,
    setFrequency,
    maximum,
    setMaximum,
    validation,
    selectedType,
    selectType,
    selectStep,
    command,
    steps,
    submit,
  };
}
