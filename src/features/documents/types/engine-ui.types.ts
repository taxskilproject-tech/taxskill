import type { RefObject } from "react";

import type {
  DocumentResult,
  ObligationSummary,
  RuleRow,
  SlotSpec,
} from "@/domain/documents/types/document.types";
import type {
  DocumentModule,
  EngineVersion,
  Frequency,
} from "@/domain/documents/types/engine.types";
import type { CatalogChoice } from "@/features/documents/types/document-ui.types";

export interface RecurrenceFieldsProps {
  frequency: Frequency | null;
  onFrequency: (value: Frequency) => void;
  configuration?: RecurrenceConfiguration;
  allowEventual?: boolean;
  allowIncomplete?: boolean;
  compact?: boolean;
}
export type RecurrenceConfiguration = Pick<
  EngineVersion,
  "interval_count" | "interval_unit" | "anchor_date"
> & { deadline_offset_days: number | null };
export interface DeadlineFieldsProps {
  initial?: number | null;
  eventual: boolean;
  allowIncomplete?: boolean;
  compact?: boolean;
}
export interface RuleMetadataProps {
  rule?: RuleRow;
  maximum: number;
  onMaximum: (value: number) => void;
}
export type RulePriorityProps = Pick<RuleMetadataProps, "rule">;
export interface RuleStartFieldsProps {
  companyId?: string;
  rule?: RuleRow;
  compact?: boolean;
}
export interface RuleSlotsProps {
  maximum: number;
  slots?: SlotSpec[];
  compact?: boolean;
}
export interface RuleConditionsProps {
  frequency: Frequency;
  module: DocumentModule;
  configuration?: EngineVersion;
  initialStage?: string;
}
export interface RuleScheduleProps extends RuleStartFieldsProps {
  module: DocumentModule;
  frequency: Frequency;
  maximum: number;
  setFrequency: RecurrenceFieldsProps["onFrequency"];
  setMaximum: RuleMetadataProps["onMaximum"];
  selectedType?: CatalogChoice;
}
export interface RuleFinalProps
  extends RuleResponsibilityProps, RulePreviewProps {
  summary: FormData | null;
}
export interface RuleResponsibilityProps {
  companyId: string;
  module: DocumentModule;
  rule?: RuleRow;
}
export interface ResponsiblePickerProps {
  companyId: string | null;
  module: DocumentModule | "actividades";
  selected?: string | null;
  name?: string;
  disabled?: boolean;
}
export interface RulePreviewProps {
  form: RefObject<HTMLFormElement | null>;
}
export interface RuleEngineProps {
  rule: RuleRow;
}
export interface GenerationResultProps {
  result: DocumentResult | null;
}
export interface ReassignmentProps {
  summary: ObligationSummary;
}
