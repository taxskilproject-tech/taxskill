import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { APPLICABILITY_LABELS } from "@/domain/company-profile/constants/regimes";
import { FREQUENCY_LABELS } from "@/domain/documents/constants/engine";
import type { TemplateItemRowProps } from "@/features/deliverable-templates/types/template-ui.types";
import { templateDeadline } from "@/features/deliverable-templates/utils/template-presentation";

export function TemplateItemRow({
  item,
  order,
  issue,
  onEdit,
}: TemplateItemRowProps) {
  const { frequency, deliverable_specs } = item.configuration;
  const status = item.included
    ? issue
      ? "Por completar"
      : "Listo"
    : "Excluido";
  return (
    <article className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 sm:flex-nowrap">
      <div className="min-w-0 grow">
        <h3 className="break-words text-sm font-semibold">
          {order > 0 && (
            <span className="mr-2 font-normal text-slate-600">
              {String(order).padStart(2, "0")}
            </span>
          )}
          {item.name}
        </h3>
        <p className="text-xs text-slate-600">
          {APPLICABILITY_LABELS[item.condition]} ·{" "}
          {deliverable_specs.length === 1
            ? "1 archivo"
            : `${deliverable_specs.length} archivos`}
        </p>
        <p className="text-sm text-slate-700">
          {frequency ? FREQUENCY_LABELS[frequency] : "Sin frecuencia"} ·{" "}
          {templateDeadline(item.configuration)}
        </p>
        {issue && <p className="text-sm text-amber-800">{issue}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Badge tone={issue ? "warning" : item.included ? "success" : "neutral"}>
          {status}
        </Badge>
        <Button
          aria-label={`${issue ? "Completar" : "Editar"} ${item.name}`}
          onClick={() => onEdit(item)}
          variant="secondary"
        >
          {issue ? "Completar" : "Editar"}
        </Button>
      </div>
    </article>
  );
}
