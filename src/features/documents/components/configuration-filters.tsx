"use client";

import { Button } from "@/components/atoms/button";
import { CheckboxField } from "@/components/molecules/checkbox-field";
import { FilterDisclosure } from "@/components/molecules/filter-disclosure";
import { SelectField } from "@/components/molecules/select-field";
import { MODULE_LABELS } from "@/domain/documents/constants/engine";
import { useWorkspace } from "@/features/auth/providers/workspace-context";
import type { ConfigurationFiltersProps } from "@/features/documents/types/configuration-filters.types";

export function ConfigurationFilters({
  filters,
  resource,
  busy,
}: ConfigurationFiltersProps) {
  const { context } = useWorkspace();
  const count = [
    filters.module,
    filters.active,
    filters.company,
    filters.deleted,
  ].filter(Boolean).length;
  return (
    <section
      className={
        resource === "catalog"
          ? "grid items-end gap-2 lg:grid-cols-[minmax(0,1fr)_minmax(10rem,auto)_auto] lg:has-[details[open]]:grid-cols-1"
          : "grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:has-[details[open]]:grid-cols-1"
      }
      aria-label="Buscar configuración documental"
    >
      <form
        className="flex gap-2"
        key={filters.query}
        onSubmit={(event) => {
          event.preventDefault();
          filters.setQuery(
            String(new FormData(event.currentTarget).get("q") ?? ""),
          );
        }}
      >
        <label className="sr-only" htmlFor={`${resource}-query`}>
          {resource === "catalog"
            ? "Buscar tipo por nombre o código"
            : "Buscar entregable o empresa"}
        </label>
        <input
          className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm focus-visible:outline-2 focus-visible:outline-blue-600"
          id={`${resource}-query`}
          name="q"
          type="search"
          maxLength={200}
          defaultValue={filters.query}
          placeholder={
            resource === "catalog"
              ? "Buscar Planilla, PDT u otro documento…"
              : "Buscar entregable o empresa…"
          }
        />
        <Button
          type="submit"
          loading={busy}
          loadingText="Buscando…"
          variant="secondary"
        >
          Buscar
        </Button>
      </form>
      {resource === "catalog" && (
        <SelectField
          id="catalog-module"
          label="Módulo"
          value={filters.module}
          onChange={(e) => filters.setModule(e.target.value)}
        >
          <option value="">Todos los módulos</option>
          {Object.entries(MODULE_LABELS)
            .filter(([key]) => key !== "actividades")
            .map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
        </SelectField>
      )}
      <FilterDisclosure
        label={resource === "catalog" ? "Estado e historial" : "Filtros"}
        count={
          resource === "catalog"
            ? count - Number(Boolean(filters.module))
            : count
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {resource === "rules" && (
            <SelectField
              id={`${resource}-module`}
              label="Módulo"
              value={filters.module}
              onChange={(e) => filters.setModule(e.target.value)}
            >
              <option value="">Todos los módulos</option>
              {Object.entries(MODULE_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </SelectField>
          )}
          <SelectField
            id={`${resource}-active`}
            label="Estado"
            value={filters.active}
            onChange={(e) => filters.setActive(e.target.value)}
          >
            <option value="">Todos los estados</option>
            <option value="true">
              {resource === "catalog" ? "Disponibles" : "Activas"}
            </option>
            <option value="false">
              {resource === "catalog" ? "Pausados" : "Pausadas o borradores"}
            </option>
          </SelectField>

          <CheckboxField
            id={`${resource}-deleted`}
            checked={filters.deleted}
            label="Incluir eliminados"
            onChange={(e) => filters.setDeleted(String(e.target.checked))}
          />
        </div>
      </FilterDisclosure>
      {(count > 0 || filters.query) && (
        <p className="text-xs text-slate-600 sm:col-span-full">
          Aplicados:{" "}
          {[
            filters.query,
            filters.module
              ? Object.entries(MODULE_LABELS).find(
                  ([key]) => key === filters.module,
                )?.[1]
              : "",
            filters.active === "true"
              ? resource === "catalog"
                ? "Disponibles"
                : "Activas"
              : filters.active === "false"
                ? resource === "catalog"
                  ? "Pausados"
                  : "Pausadas / borradores"
                : "",
            context.companies.find((item) => item.id === filters.company)
              ?.legal_name,
            filters.deleted ? "Incluye eliminados" : "",
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}
    </section>
  );
}
