import { Button } from "@/components/atoms/button";
import { TemplateItemRow } from "@/features/deliverable-templates/components/template-item-row";
import type { TemplateDocumentGroupProps } from "@/features/deliverable-templates/types/template-ui.types";
import { canFillTemplateDeadline } from "@/features/deliverable-templates/utils/template-presentation";

export function TemplateDocumentGroup({
  group,
  visible,
  messages,
  onEdit,
  onSetDeadlines,
}: TemplateDocumentGroupProps) {
  const pending = visible.filter((item) => messages.has(item.code)).length;
  const noDeadline = visible.filter(canFillTemplateDeadline);
  const headingId = `template-group-${group.id}`;
  const order = group.items
    .filter((item) => item.included)
    .map((item) => item.code);
  return (
    <section
      aria-labelledby={headingId}
      className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3
            tabIndex={-1}
            id={headingId}
            className="scroll-mt-36 font-semibold"
          >
            {group.label}
          </h3>
          <p className="text-sm text-slate-600">
            {visible.length} {visible.length === 1 ? "documento" : "documentos"}
            {pending > 0 && ` · ${pending} por completar`}
          </p>
        </div>
        {noDeadline.length > 1 && (
          <Button
            variant="secondary"
            onClick={() => onSetDeadlines(noDeadline)}
          >
            Aplicar el mismo plazo a {noDeadline.length}
          </Button>
        )}
      </div>
      <div className="space-y-2">
        {visible.map((item) => (
          <TemplateItemRow
            key={item.code}
            item={item}
            issue={messages.get(item.code)}
            order={order.indexOf(item.code) + 1}
            onEdit={onEdit}
          />
        ))}
      </div>
    </section>
  );
}
