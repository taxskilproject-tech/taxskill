import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import type { TemplateSummaryProps } from "@/features/deliverable-templates/types/template-ui.types";

export function TemplateSummary({
  template,
  busy,
  showPublish,
  onPublish,
}: TemplateSummaryProps) {
  const { latest, published } = template;
  const pending = new Set(latest.issues.map((issue) => issue.code));
  const included = latest.items.filter((item) => item.included);
  const ready = included.filter((item) => !pending.has(item.code)).length;
  const isPublished = Boolean(latest.published_at);
  return (
    <section
      aria-label="Estado de publicación"
      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3"
    >
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={isPublished ? "success" : "neutral"}>
            {isPublished ? "Publicada" : "Borrador"}
          </Badge>
          <p className="text-sm text-slate-700">
            Versión {latest.version_number} · {ready} de {included.length}{" "}
            documentos listos
          </p>
        </div>
        {!isPublished && published && (
          <p className="text-sm text-slate-700">
            La versión {published.version_number} sigue vigente para nuevas
            empresas.
          </p>
        )}
        {!isPublished && pending.size > 0 && (
          <p className="text-sm text-amber-800">
            Completa los pendientes para publicar.
          </p>
        )}
        {latest.issues
          .filter(
            (issue) => !latest.items.some((item) => item.code === issue.code),
          )
          .map((issue) => (
            <p key={issue.message} className="text-sm text-amber-800">
              {issue.message}
            </p>
          ))}
      </div>
      {showPublish && !isPublished && (
        <Button
          disabled={pending.size > 0}
          loading={busy}
          loadingText="Publicando plantilla…"
          onClick={onPublish}
        >
          Publicar para nuevas empresas
        </Button>
      )}
    </section>
  );
}
