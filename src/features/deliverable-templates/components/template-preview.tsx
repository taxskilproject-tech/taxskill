import { useState } from "react";

import { Button } from "@/components/atoms/button";
import {
  emptyChecklist,
  parseChecklist,
} from "@/domain/company-profile/utils/profile";
import { FREQUENCY_LABELS } from "@/domain/documents/constants/engine";
import { CompanyChecklist } from "@/features/deliverable-templates/components/company-checklist";
import type {
  TemplatePreviewProps,
  TemplateSimulationProps,
  TemplateViewSwitchProps,
} from "@/features/deliverable-templates/types/template-ui.types";
import {
  applicableTemplateItems,
  templateDeadline,
  templatePreviewGroups,
} from "@/features/deliverable-templates/utils/template-presentation";

export function TemplatePreview({ items, profile }: TemplatePreviewProps) {
  const applicable = applicableTemplateItems(items, profile);
  return (
    <section
      className="min-w-0 space-y-3"
      aria-label="Entregables que recibirá la empresa"
    >
      <p className="text-sm font-medium" role="status">
        {applicable.length} entregables aplicables. Al crear la empresa quedarán
        pendientes de responsable.
      </p>
      {templatePreviewGroups(items, profile).map((group) => {
        return (
          <details
            key={group.id}
            open
            className="rounded-lg border border-slate-200 p-3"
          >
            <summary className="min-h-11 cursor-pointer font-medium">
              {group.label} · {group.items.length}
            </summary>
            <ol className="divide-y divide-slate-100">
              {group.items.map((item, index) => (
                <li key={item.code} className="flex gap-2 py-2 text-sm">
                  <span className="font-semibold text-blue-800">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-xs text-slate-600">
                      {item.configuration.frequency
                        ? FREQUENCY_LABELS[item.configuration.frequency]
                        : "Sin frecuencia"}{" "}
                      · {templateDeadline(item.configuration)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </details>
        );
      })}
    </section>
  );
}

export function TemplateSimulation({ version }: TemplateSimulationProps) {
  const [checklist, setChecklist] = useState(emptyChecklist);
  const profile = parseChecklist(checklist);
  return (
    <section
      aria-label="Simulación para una empresa nueva"
      className="grid items-start gap-3 lg:grid-cols-[minmax(14rem,1fr)_minmax(0,2fr)]"
    >
      {!version.published_at && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 lg:col-span-full">
          Vista previa del borrador. Las altas usan la versión publicada cuando
          está disponible.
        </p>
      )}
      <CompanyChecklist value={checklist} onChange={setChecklist} simulation />
      {profile.success ? (
        <TemplatePreview items={version.items} profile={profile.data} />
      ) : (
        <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">
          {checklist.plame
            ? "Selecciona la cobertura laboral para ver los documentos."
            : "Elige Tributario, Documentos laborales o ambos para ver la lista."}
        </p>
      )}
    </section>
  );
}

export function TemplateViewSwitch({
  preview,
  disabled,
  onChange,
}: TemplateViewSwitchProps) {
  return (
    <div
      role="group"
      aria-label="Vista de la plantilla"
      className="flex flex-wrap gap-2"
    >
      <Button
        aria-pressed={!preview}
        disabled={disabled}
        variant={!preview ? "primary" : "secondary"}
        onClick={() => onChange(false)}
      >
        Configurar documentos
      </Button>
      <Button
        aria-pressed={preview}
        disabled={disabled}
        variant={preview ? "primary" : "secondary"}
        onClick={() => onChange(true)}
      >
        Ver qué pedirá una empresa
      </Button>
    </div>
  );
}
