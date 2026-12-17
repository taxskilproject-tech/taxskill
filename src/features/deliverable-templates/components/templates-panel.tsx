"use client";
import Link from "next/link";

import { Button } from "@/components/atoms/button";
import { FeedbackMessage } from "@/components/molecules/feedback-message";
import { SelectField } from "@/components/molecules/select-field";
import { TAX_REGIMES } from "@/domain/company-profile/constants/regimes";
import { DOCUMENT_CATALOG_TEMPLATES } from "@/domain/documents/constants/catalog-templates";
import { deliverableTemplatesSchema } from "@/domain/documents/contracts/template.schema";
import { QueryState } from "@/features/access/components/query-state";
import { useCommand } from "@/features/access/hooks/use-command";
import { usePresentation } from "@/features/access/hooks/use-presentation";
import { TemplateWorkspace } from "@/features/deliverable-templates/components/template-workspace";
import { useDocumentQuery } from "@/features/documents/hooks/use-document-query";

const REGIME_CODES = TAX_REGIMES.map((item) => item.code);

export function TemplatesPanel() {
  const [regime, setRegime] = usePresentation(
    "templateRegime",
    "",
    REGIME_CODES,
  );
  const query = useDocumentQuery(
    "deliverable_templates",
    {},
    deliverableTemplatesSchema,
  );
  const command = useCommand();
  const selected = query.data?.rows.find((item) => item.regime_code === regime);
  async function initialize() {
    if (
      await command.submit("InitializeDeliverableTemplates", {
        templates: DOCUMENT_CATALOG_TEMPLATES,
      })
    )
      await query.refetch();
  }
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">Plantillas por régimen</h2>
      <div className="flex flex-wrap items-center gap-x-3 text-sm text-slate-600">
        <p>
          Define qué documentos se pedirán a las empresas nuevas de cada
          régimen.
        </p>
        <Link
          className="inline-flex min-h-11 items-center font-medium text-blue-800 underline underline-offset-4"
          href="/configuracion?tab=reglas"
        >
          Revisar una empresa existente
        </Link>
      </div>
      {query.data && (
        <p className="text-sm font-medium">
          Regímenes listos para el alta ·{" "}
          {TAX_REGIMES.filter((item) =>
            query.data.rows.some(
              (row) => row.regime_code === item.code && row.published,
            ),
          )
            .map((item) => item.label)
            .join(", ") || "Ninguno"}
        </p>
      )}
      <SelectField
        id="template-regime"
        label="Régimen o categoría tributaria"
        value={regime}
        onChange={(event) => setRegime(event.target.value)}
      >
        <option value="">Seleccionar régimen</option>
        {TAX_REGIMES.map((item) => {
          const template = query.data?.rows.find(
            (row) => row.regime_code === item.code,
          );
          const state = template?.published
            ? "Publicada"
            : template
              ? "Borrador"
              : "";
          return (
            <option key={item.code} value={item.code}>
              {item.label}
              {state && ` · ${state}`}
            </option>
          );
        })}
      </SelectField>
      <QueryState
        error={query.error}
        loading={query.isPending}
        retrying={query.isFetching}
        onRetry={() => {
          void query.refetch();
        }}
      >
        {query.data?.rows.length === 0 && (
          <Button
            loading={command.busy}
            loadingText="Preparando plantillas…"
            onClick={() => {
              void initialize();
            }}
          >
            Preparar catálogo y ocho borradores
          </Button>
        )}
        {regime && !selected && Boolean(query.data?.rows.length) && (
          <p>Este régimen aún no tiene una plantilla preparada.</p>
        )}
        {!regime && Boolean(query.data?.rows.length) && (
          <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">
            Selecciona un régimen para revisar sus documentos, completar plazos
            o ver qué recibirá una empresa nueva.
          </p>
        )}
        {selected && (
          <TemplateWorkspace
            key={selected.id}
            template={selected}
            onChanged={() => {
              void query.refetch();
            }}
          />
        )}
      </QueryState>
      {command.error && (
        <FeedbackMessage kind="error">{command.error}</FeedbackMessage>
      )}
    </section>
  );
}
