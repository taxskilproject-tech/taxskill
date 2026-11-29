import type { SlotSpec } from "@/domain/documents/types/document.types";
import type { SlotFileSummary } from "@/features/documents/types/document-ui.types";

export function slotFileSummary(
  position: number,
  spec?: SlotSpec,
): SlotFileSummary {
  return {
    label: spec?.label ?? `Archivo ${position}`,
    formats: spec?.allowed_formats ?? ["pdf"],
  };
}
