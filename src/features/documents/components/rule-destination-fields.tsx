import { SelectField } from "@/components/molecules/select-field";
import { MODULE_LABELS } from "@/domain/documents/constants/engine";
import { useWorkspace } from "@/features/auth/providers/workspace-context";
import type { RuleDestinationProps } from "@/features/documents/types/document-ui.types";

export function RuleDestinationFields({
  rule,
  companyId,
  module,
  modules,
  onCompany,
  onModule,
}: RuleDestinationProps) {
  const { context } = useWorkspace();
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <input name="company_id" type="hidden" value={companyId} />
      <input name="module" type="hidden" value={module} />
      <SelectField
        disabled={Boolean(rule)}
        id="rule-company"
        label="Empresa"
        onChange={(event) => onCompany(event.target.value)}
        required
        value={companyId}
      >
        <option value="">Seleccionar empresa activa</option>
        {context.companies
          .filter(
            (item) => item.status === "active" || item.id === rule?.company_id,
          )
          .map((item) => (
            <option key={item.id} value={item.id}>
              {item.legal_name}
            </option>
          ))}
      </SelectField>
      <SelectField
        disabled={Boolean(rule) || !companyId}
        id="rule-module"
        label="Módulo"
        onChange={(event) => {
          const next = modules.find((item) => item === event.target.value);
          if (next) onModule(next);
        }}
        value={module}
      >
        {(rule ? [module] : modules).map((option) => (
          <option key={option} value={option}>
            {MODULE_LABELS[option]}
          </option>
        ))}
      </SelectField>
    </div>
  );
}
