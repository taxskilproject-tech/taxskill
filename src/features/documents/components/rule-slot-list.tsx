import { FOCUS_RING } from "@/components/constants/control-styles";
import type { RuleSlotListProps } from "@/features/documents/types/document-ui.types";

export function RuleSlotList({ files, selected, onSelect }: RuleSlotListProps) {
  return (
    <ol
      aria-label="Lista de archivos requeridos"
      className="max-h-52 divide-y divide-slate-200 overflow-y-auto rounded-lg border border-slate-200 bg-white"
    >
      {files.map((file, index) => {
        const position = index + 1;
        const isSelected = position === selected;
        return (
          <li key={position}>
            <button
              aria-pressed={isSelected}
              className={`flex min-h-11 w-full min-w-0 items-start gap-2 px-2 py-1.5 text-left ${FOCUS_RING} focus-visible:-outline-offset-2 ${isSelected ? "bg-blue-100 text-blue-950" : "text-slate-800 hover:bg-slate-50"}`}
              onClick={() => onSelect(position)}
              type="button"
            >
              <span className="mt-0.5 shrink-0 text-xs tabular-nums text-slate-600">
                {position}.
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium wrap-break-word">
                  {file.label.trim() || "Sin nombre"}
                </span>
                <span
                  className={`block text-xs ${file.formats.length ? "text-slate-600" : "text-amber-800"}`}
                >
                  {file.formats.length
                    ? file.formats.join(", ").toUpperCase()
                    : "Sin formatos"}
                </span>
              </span>
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-xs font-medium"
                >
                  Editando
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
