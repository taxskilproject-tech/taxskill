import type {
  ChecklistSelection,
  DocumentaryProfile,
} from "@/domain/company-profile/types/profile.types";
import type { CatalogRow } from "@/domain/documents/types/document.types";
import type {
  DeliverableTemplate,
  TemplateItem,
  TemplateVersion,
} from "@/domain/documents/types/template.types";

export interface CompanyChecklistProps {
  value: ChecklistSelection;
  onChange: (value: ChecklistSelection) => void;
  disabled?: boolean;
  simulation?: boolean;
}
export interface TemplateItemsProps {
  items: TemplateItem[];
  issues: TemplateVersion["issues"];
  onEdit: (item: TemplateItem) => void;
  onSetDeadlines: (items: TemplateItem[]) => void;
  onAdd: (search: string) => void;
}
export interface TemplateItemGroup {
  id: string;
  label: string;
  shortLabel: string;
  module: TemplateItem["module"];
  stage: TemplateItem["stage"];
  items: TemplateItem[];
}
export interface TemplateDocumentGroupProps {
  group: TemplateItemGroup;
  visible: TemplateItem[];
  messages: Map<string, string>;
  onEdit: TemplateItemsProps["onEdit"];
  onSetDeadlines: TemplateItemsProps["onSetDeadlines"];
}
export interface TemplateItemRowProps {
  item: TemplateItem;
  order: number;
  issue?: string;
  onEdit: (item: TemplateItem) => void;
}
export interface TemplateEditorProps {
  item: TemplateItem;
  issue?: string;
  busy: boolean;
  error: string | null;
  onSave: (item: TemplateItem) => Promise<boolean>;
  onCancel: () => void;
}
export interface TemplateWorkspaceProps {
  template: DeliverableTemplate;
  onChanged: () => void;
}
export interface TemplateSummaryProps {
  template: DeliverableTemplate;
  busy: boolean;
  showPublish: boolean;
  onPublish: () => void;
}
export interface TemplatePreviewProps {
  items: TemplateItem[];
  profile: DocumentaryProfile;
}
export interface TemplateSimulationProps {
  version: TemplateVersion;
}
export interface TemplateViewSwitchProps {
  preview: boolean;
  disabled?: boolean;
  onChange: (preview: boolean) => void;
}
export interface TemplateAddProps {
  items: TemplateItem[];
  busy: boolean;
  error: string | null;
  initialQuery?: string;
  onAdd: (item: CatalogRow) => void;
}
export interface CatalogUsageProps {
  id: string;
}

export interface TemplateDeadlinesProps {
  items: TemplateItem[];
  busy: boolean;
  error: string | null;
  onSave: (days: number) => Promise<boolean>;
  onCancel: () => void;
}
