import { documentAppliesToProfile } from "@/domain/company-profile/utils/profile";
import { DOCUMENT_MODULES } from "@/domain/documents/constants/engine";
import type { SlotSpec } from "@/domain/documents/types/document.types";
import type { DocumentModule } from "@/domain/documents/types/engine.types";
import type { CatalogChoice } from "@/features/documents/types/document-ui.types";

export function catalogCode(module: DocumentModule, name: string) {
  const slug = name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  const fallback = Array.from(name.trim(), (letter) =>
    letter.codePointAt(0)?.toString(16),
  ).join("_");
  return `${module}_${slug || fallback}`.slice(0, 60);
}

export function availableDocumentModules(
  profile: Parameters<typeof documentAppliesToProfile>[0],
) {
  return DOCUMENT_MODULES.filter((module) =>
    documentAppliesToProfile(profile, "", module),
  );
}

export function defaultCatalogFiles(
  choice: CatalogChoice,
  maximum: number,
): SlotSpec[] {
  const count = choice.code === "tributario_pdt" ? 2 : 1;
  return Array.from({ length: count }, (_, index) => ({
    position_code: `file_${index + 1}`,
    label: count > 1 ? `PDT ${index + 1}` : choice.name.slice(0, 120),
    display_order: index + 1,
    allowed_formats: choice.suggested_formats,
    max_file_bytes: maximum,
  }));
}
