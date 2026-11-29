import { useState } from "react";

import { FeedbackMessage } from "@/components/molecules/feedback-message";
import { SidePanel } from "@/components/organisms/side-panel";
import type { TemplateItem } from "@/domain/documents/types/template.types";
import { useCommand } from "@/features/access/hooks/use-command";
import { TemplateAdd } from "@/features/deliverable-templates/components/template-add";
import { TemplateDeadlines } from "@/features/deliverable-templates/components/template-deadlines";
import { TemplateEditor } from "@/features/deliverable-templates/components/template-editor";
import { TemplateItems } from "@/features/deliverable-templates/components/template-items";
import {
  TemplateSimulation,
  TemplateViewSwitch,
} from "@/features/deliverable-templates/components/template-preview";
import { TemplateSummary } from "@/features/deliverable-templates/components/template-summary";
import type { TemplateWorkspaceProps } from "@/features/deliverable-templates/types/template-ui.types";
import {
  applyTemplateDeadlines,
  catalogTemplateItem,
} from "@/features/deliverable-templates/utils/template-presentation";

export function TemplateWorkspace({
  template,
  onChanged,
}: TemplateWorkspaceProps) {
  const command = useCommand();
  const [selected, setSelected] = useState<TemplateItem>();
  const [addSearch, setAddSearch] = useState<string | null>(null);
  const adding = addSearch !== null;
  const [preview, setPreview] = useState(false);
  const [deadlineItems, setDeadlineItems] = useState<TemplateItem[]>([]);
  const [feedback, setFeedback] = useState("");
  const version = template.latest;
  async function save(items: TemplateItem[]) {
    setFeedback("");
    const succeeded = await command.submit("SaveDeliverableTemplate", {
      template_id: template.id,
      version_id: version.id,
      expected_revision: version.revision,
      items,
    });
    if (succeeded) {
      setSelected(undefined);
      setAddSearch(null);
      setDeadlineItems([]);
      setFeedback("Cambios guardados en el borrador.");
      onChanged();
    }
    return succeeded;
  }
  async function publish() {
    setFeedback("");
    if (
      await command.submit("PublishDeliverableTemplate", {
        template_id: template.id,
        version_id: version.id,
        expected_revision: version.revision,
      })
    ) {
      setFeedback("Versión publicada para altas nuevas.");
      onChanged();
    }
  }
  return (
    <div className="space-y-3">
      <TemplateSummary
        template={template}
        showPublish={!preview}
        busy={
          command.busy && !selected && !adding && deadlineItems.length === 0
        }
        onPublish={publish}
      />
      {feedback && <FeedbackMessage kind="success">{feedback}</FeedbackMessage>}
      {command.error && !selected && !adding && deadlineItems.length === 0 && (
        <FeedbackMessage kind="error">{command.error}</FeedbackMessage>
      )}
      <TemplateViewSwitch
        preview={preview}
        onChange={setPreview}
        disabled={command.busy}
      />
      <div hidden={preview}>
        <TemplateItems
          items={version.items}
          issues={version.issues}
          onEdit={(item) => {
            command.clear();
            setSelected(item);
          }}
          onSetDeadlines={(items) => {
            command.clear();
            setDeadlineItems(items);
          }}
          onAdd={(search) => {
            command.clear();
            setAddSearch(search);
          }}
        />
      </div>
      {preview && <TemplateSimulation version={version} />}
      {selected && (
        <SidePanel
          title={selected.name}
          wide
          onClose={() => setSelected(undefined)}
        >
          <TemplateEditor
            key={`${version.id}:${selected.code}`}
            item={selected}
            issue={
              version.issues.find(({ code }) => code === selected.code)?.message
            }
            busy={command.busy}
            error={command.error}
            onCancel={() => setSelected(undefined)}
            onSave={(item) =>
              save(
                version.items.map((current) =>
                  current.code === item.code ? item : current,
                ),
              )
            }
          />
        </SidePanel>
      )}
      {deadlineItems.length > 0 && (
        <SidePanel
          title="Aplicar un plazo común"
          onClose={() => setDeadlineItems([])}
        >
          <TemplateDeadlines
            items={deadlineItems}
            busy={command.busy}
            error={command.error}
            onCancel={() => setDeadlineItems([])}
            onSave={(days) =>
              save(applyTemplateDeadlines(version.items, deadlineItems, days))
            }
          />
        </SidePanel>
      )}
      {adding && (
        <SidePanel
          title="Agregar a la plantilla"
          onClose={() => setAddSearch(null)}
        >
          <TemplateAdd
            error={command.error}
            items={version.items}
            initialQuery={addSearch}
            busy={command.busy}
            onAdd={(item) => {
              void save([
                ...version.items,
                catalogTemplateItem(
                  item,
                  Math.max(
                    0,
                    ...version.items.map((current) => current.position),
                  ) + 1,
                ),
              ]);
            }}
          />
        </SidePanel>
      )}
    </div>
  );
}
