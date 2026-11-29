import type {
  CatalogRow,
  Deliverable,
  DocumentRow,
  DocumentVersion,
  ObligationDetail,
  ObligationSummary,
  RuleRow,
  SlotSpec,
  SubmissionCycle,
  UploadIntent,
} from "@/domain/documents/types/document.types";
import type { DocumentModule } from "@/domain/documents/types/engine.types";
import type { CatalogUsage } from "@/domain/documents/types/template.types";

export interface ObligationListProps {
  workerId?: string;
  employmentPeriodId?: string;
  employmentStage?: string;
  companyId?: string;
  module?: string;
  compact?: boolean;
}
export interface ObligationFiltersProps {
  period: string;
  state: string;
  onPeriod: (value: string) => void;
  onState: (value: string) => void;
}
export interface ObligationDetailProps {
  obligationId: string;
}
export interface ObligationWorkspaceProps extends ObligationDetailProps {
  detail: ObligationDetail;
  canReview: boolean;
}
export interface ObligationRouteProps {
  params: Promise<{ obligationId: string }>;
}
export interface ObligationCardProps {
  obligation: ObligationSummary;
  origin?: string;
}
export interface ObligationRowsProps {
  hideCompany?: boolean;
  rows: ObligationSummary[];
  origin: string;
}
export interface DeliverableCardProps {
  deliverable: Deliverable;
  detail: ObligationDetail;
  section?: string;
}
export interface UploadControlProps {
  deliverable: Deliverable;
  cycle: SubmissionCycle;
  specs: SlotSpec;
  recovery?: UploadIntent;
}
export interface ReviewControlsProps {
  deliverable: Deliverable;
  summary: ObligationSummary;
}
export interface DispositionProps {
  summary: ObligationSummary;
}
export interface HistoryProps {
  obligationId: string;
  summary: ObligationSummary;
}
export interface VersionRowProps {
  version: DocumentVersion;
  summary: ObligationSummary;
}
export interface DownloadProps {
  versionId: string;
  extension?: string;
  name?: string;
  preview?: boolean;
  inlinePreview?: boolean;
}
export interface CatalogFormProps {
  item?: CatalogRow;
  quick?: { module: DocumentModule; name: string };
  onSaved: (item: CatalogChoice) => void;
  onCancel: () => void;
}
export type CatalogChoice = Pick<
  CatalogRow,
  "id" | "module" | "code" | "name" | "category" | "suggested_formats"
>;
export interface CatalogItemProps {
  item: CatalogRow;
  onEdit: () => void;
  onViewCompanies: () => void;
}
export type CatalogSelection =
  { mode: "create" } | { mode: "edit" | "usage"; id: string };
export interface CatalogUsageProps {
  item: CatalogRow;
}
export interface CatalogCompanyUsageProps {
  module: CatalogRow["module"];
  row: CatalogUsage["rows"][number];
}
export interface RuleItemProps {
  rule: RuleRow;
  onEdit: () => void;
}
export interface DocumentLifecycleProps {
  entity: "document_types" | "requirement_rules";
  id: string;
  revision: number;
  deleted: boolean;
  onChanged?: () => void;
}
export interface RuleFormProps {
  initialCompanyId?: string;
  initialModule?: "tributario" | "laboral_general" | "laboral_trabajador";
  onSaved: () => void;
  rule?: RuleRow;
}
export interface RuleDestinationProps {
  rule?: RuleRow;
  companyId: string;
  module: DocumentModule;
  modules: readonly DocumentModule[];
  onCompany: (value: string) => void;
  onModule: (value: DocumentModule) => void;
}
export interface RuleCatalogPickerProps {
  companyId: string;
  module: DocumentModule;
  selected?: CatalogChoice;
  onSelect: (choice: CatalogChoice | undefined) => void;
  onCreate: (name: string) => void;
}
export interface FileFieldsProps {
  maximum: number;
}
export interface DocumentItemProps {
  document: DocumentRow;
  origin?: string;
  allowActions?: boolean;
}
export interface FormatFieldsProps {
  name: string;
  selected?: readonly string[];
  disabled?: boolean;
  compact?: boolean;
}
export interface SlotFieldsProps {
  position: number;
  maximum: number;
  spec?: SlotSpec;
  compact?: boolean;
  onSummaryChange?: (summary: SlotFileSummary) => void;
}
export interface SlotFileSummary {
  label: string;
  formats: readonly string[];
}
export interface RuleSlotListProps {
  files: SlotFileSummary[];
  selected: number;
  onSelect: (position: number) => void;
}

export type RuleOperationsProps = Pick<RuleItemProps, "rule">;
