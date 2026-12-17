import type { ReportFilters } from "@/domain/reporting/types/reporting.types";
import {
  moduleLabel,
  stateLabel,
} from "@/domain/reporting/utils/report-labels";

const OMIT = new Set([
  "page",
  "pageSize",
  "report",
  "sort",
  "scope",
  "assistant_id",
  "document_view",
]);
const LABELS: Readonly<Record<string, string>> = {
  assistant_id: "Asistente contable",
  document_month: "Periodo documental",
  document_view: "Vista de documentos",
  company_id: "Empresa",
  q: "Búsqueda",
  period: "Periodo",
  worker_id: "Trabajador",
  document_type_id: "Tipo documental",
  actor_id: "Actor",
  resource: "Recurso",
  action: "Acción",
  due_from: "Desde",
  due_to: "Hasta",
  from: "Desde",
  to: "Hasta",
  year: "Año",
  month: "Mes",
  class: "Clase",
  include_deleted: "Históricos",
  indicator: "Indicador",
  indicators: "Indicadores",
};
export function activeReportFilters(
  filters: ReportFilters,
  only?: string,
  companyName?: string,
): string[] {
  return Object.entries(filters)
    .filter(
      ([key, value]) =>
        (!only || only === key) &&
        !OMIT.has(key) &&
        value !== undefined &&
        value !== "" &&
        value !== false &&
        (!Array.isArray(value) || value.length > 0),
    )
    .map(([key, value]) => {
      if (key === "module") return moduleLabel(String(value));
      if (key === "state") return stateLabel(String(value));
      const label = LABELS[key] ?? key;
      if (key === "company_id" && companyName) return label + " " + companyName;
      if (only || key.endsWith("_id") || value === true) return label;
      return label + " " + String(value);
    });
}
