import type { DocumentaryProfile } from "@/domain/company-profile/types/profile.types";
import {
  appliesToProfile,
  documentCondition,
} from "@/domain/company-profile/utils/profile";
import type { CatalogRow } from "@/domain/documents/types/document.types";
import type {
  TemplateConfiguration,
  TemplateItem,
} from "@/domain/documents/types/template.types";
import type { TemplateItemGroup } from "@/features/deliverable-templates/types/template-ui.types";

export function applicableTemplateItems(
  items: TemplateItem[],
  profile: DocumentaryProfile,
) {
  return items
    .filter(
      (item) =>
        item.included && appliesToProfile(profile, item.module, item.condition),
    )
    .toSorted(
      (a, b) => a.position - b.position || a.code.localeCompare(b.code),
    );
}
export function templateDeadline(configuration: TemplateConfiguration) {
  const { frequency, deadline_offset_days: days, anchor_date } = configuration;
  if (frequency === "unica")
    return anchor_date
      ? `Vence el ${anchor_date.split("-").reverse().join("/")}`
      : "Falta fecha límite";
  if (days === null) return "Sin plazo";
  if (days === 0)
    return frequency === "eventual"
      ? "El día del evento"
      : "Al cierre del periodo";
  const direction = days > 0 ? "después" : "antes";
  const reference =
    frequency === "eventual" ? "del evento" : "del cierre del periodo";
  return `${Math.abs(days)} ${Math.abs(days) === 1 ? "día" : "días"} ${direction} ${reference}`;
}

export function canFillTemplateDeadline(item: TemplateItem) {
  const { frequency, deadline_offset_days } = item.configuration;
  return (
    item.included &&
    frequency !== null &&
    frequency !== "eventual" &&
    frequency !== "unica" &&
    deadline_offset_days === null
  );
}

export function applyTemplateDeadlines(
  items: TemplateItem[],
  targets: TemplateItem[],
  days: number,
) {
  const selected = new Set(targets.map(({ code }) => code));
  return items.map((item) =>
    selected.has(item.code) && canFillTemplateDeadline(item)
      ? {
          ...item,
          configuration: { ...item.configuration, deadline_offset_days: days },
        }
      : item,
  );
}
export function templatePreviewGroups(
  items: TemplateItem[],
  profile: DocumentaryProfile,
) {
  return templateItemGroups(applicableTemplateItems(items, profile));
}

export function templateItemGroups(items: TemplateItem[]): TemplateItemGroup[] {
  const ordered = items.toSorted(
    (a, b) => a.position - b.position || a.code.localeCompare(b.code),
  );
  const groups = [
    {
      id: "tributario",
      label: "Tributario",
      shortLabel: "Tributario",
      module: "tributario",
      stage: "any",
    },
    {
      id: "laboral_general",
      label: "Laboral general",
      shortLabel: "Laboral general",
      module: "laboral_general",
      stage: "any",
    },
    {
      id: "ingreso",
      label: "Laboral por trabajador · Ingreso",
      shortLabel: "Ingreso",
      module: "laboral_trabajador",
      stage: "ingreso",
    },
    {
      id: "relacion",
      label: "Laboral por trabajador · Relación laboral",
      shortLabel: "Relación laboral",
      module: "laboral_trabajador",
      stage: "relacion",
    },
    {
      id: "cese",
      label: "Laboral por trabajador · Cese",
      shortLabel: "Cese",
      module: "laboral_trabajador",
      stage: "cese",
    },
    {
      id: "laboral_any",
      label: "Laboral por trabajador · Todas las etapas",
      shortLabel: "Todas las etapas",
      module: "laboral_trabajador",
      stage: "any",
    },
  ] as const;
  return groups
    .map((group) => ({
      ...group,
      items: ordered.filter(
        (item) => item.module === group.module && item.stage === group.stage,
      ),
    }))
    .filter((group) => group.items.length > 0);
}
export function catalogTemplateItem(
  item: CatalogRow,
  position: number,
): TemplateItem {
  const stage = ["ingreso", "relacion", "cese"].find(
    (value) => value === item.category,
  );
  return {
    document_type_id: item.id,
    code: item.code,
    name: item.name,
    module: item.module,
    stage:
      stage === "ingreso"
        ? "ingreso"
        : stage === "cese"
          ? "cese"
          : stage === "relacion"
            ? "relacion"
            : "any",
    condition: documentCondition(item.code, item.module),
    included: true,
    position,
    configuration: {
      frequency: null,
      deadline_offset_days: null,
      interval_count: null,
      interval_unit: null,
      anchor_date: null,
      priority: "media",
      is_required: true,
      max_file_bytes: 20000000,
      allowed_formats: item.suggested_formats,
      deliverable_specs: [
        {
          position_code: "file_1",
          label: item.name,
          display_order: 1,
          allowed_formats: item.suggested_formats,
          max_file_bytes: 20000000,
        },
      ],
    },
  };
}
