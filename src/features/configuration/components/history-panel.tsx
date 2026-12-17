"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/atoms/button";
import { FormField } from "@/components/molecules/form-field";
import { SelectField } from "@/components/molecules/select-field";
import { SOFT_DELETE_ENTITIES } from "@/domain/access/constants/access";
import type { SoftDeleteEntity } from "@/domain/access/types/access.types";
import { LifecycleControl } from "@/features/access/components/lifecycle-control";
import { QueryState } from "@/features/access/components/query-state";
import { useWorkspace } from "@/features/auth/providers/workspace-context";
import { ENTITY_LABELS } from "@/features/configuration/constants/entity-labels";
import { listDeleted } from "@/features/configuration/repositories/history.repository";
import { useDataScope } from "@/lib/query/hooks/use-data-scope";
import { createScopedQueryKey } from "@/lib/query/utils/query-keys";

export function HistoryPanel() {
  const { context } = useWorkspace();
  const scope = useDataScope();
  const [entity, setEntity] = useState<SoftDeleteEntity>("companies");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const history = useQuery({
    queryKey: createScopedQueryKey(scope!, "deleted", { entity, page, search }),
    queryFn: ({ signal }) =>
      listDeleted(context.organization.id, entity, signal, page, search),
  });
  function selectEntity(value: string) {
    const found = SOFT_DELETE_ENTITIES.find((item) => item === value);
    if (found) {
      setPage(1);
      setEntity(found);
    }
  }
  return (
    <section className="space-y-5 rounded-xl border border-zinc-200 bg-white p-6">
      <h2 className="text-lg font-semibold">Restauración administrativa</h2>
      <p className="text-sm text-zinc-500">
        Conserva estados e historial. Requiere padres disponibles y no restaura
        hijos por separado. Se muestran hasta 25 registros por página.
      </p>
      <SelectField
        id="history-entity"
        label="Tipo de registro"
        onChange={(event) => selectEntity(event.target.value)}
        value={entity}
      >
        {SOFT_DELETE_ENTITIES.map((item) => (
          <option key={item} value={item}>
            {ENTITY_LABELS[item] ?? item}
          </option>
        ))}
      </SelectField>
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(
            String(new FormData(event.currentTarget).get("reason") ?? ""),
          );
          setPage(1);
        }}
      >
        <FormField
          id="search-reason"
          label="Buscar por motivo de eliminación"
          name="reason"
          maxLength={150}
        />
        <Button
          type="submit"
          loading={history.isFetching}
          loadingText="Buscando…"
        >
          Buscar
        </Button>
      </form>
      <QueryState
        error={history.error}
        loading={history.isPending}
        onRetry={() => {
          void history.refetch();
        }}
        retrying={history.isFetching}
      >
        <ul className="space-y-3">
          {history.data?.slice(0, 25).map((row) => (
            <li
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-200 p-4"
              key={row.id}
            >
              <div>
                <p className="text-sm font-medium break-all">{row.label}</p>
                <p className="mt-1 text-xs text-zinc-500">
                  {row.reason} · {row.deletedAt.slice(0, 10)}
                </p>
              </div>
              <LifecycleControl
                deleted
                entity={entity}
                id={row.id}
                onChanged={() => {
                  void history.refetch();
                }}
                revision={row.revision}
              />
            </li>
          ))}
        </ul>
        {!history.data?.length && (
          <p className="text-sm text-zinc-500">Sin eliminados de este tipo.</p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <Button disabled={page === 1} onClick={() => setPage(page - 1)}>
            Anterior
          </Button>
          Página {page}
          <Button
            disabled={(history.data?.length ?? 0) <= 25}
            onClick={() => setPage(page + 1)}
          >
            Siguiente
          </Button>
        </div>
      </QueryState>
    </section>
  );
}
