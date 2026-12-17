import Link from "next/link";

import type { CompanyIndicatorRowProps } from "../types/followup-ui.types";

export function PreparationGuide({
  row,
}: Pick<CompanyIndicatorRowProps, "row">) {
  const setup = row.preparation;
  if (!setup)
    return !row.required ? (
      <p className="mt-2 text-sm text-slate-600">
        Sin exigibles este mes. Si esperabas una entrega, consulta al
        administrador del estudio.
      </p>
    ) : null;
  const { waiting, scheduled, paused, ready } = setup;
  if (!waiting && !scheduled && !paused && row.required) return null;
  return (
    <div className="mt-2 border-t border-slate-200 pt-2 text-sm">
      <p className="font-medium">
        {waiting > 0
          ? `Preparación incompleta · ${waiting} sin responsable`
          : "Preparación actual"}
      </p>
      <p>
        {ready} activos · {scheduled} de inicio futuro · {paused} pausados o en
        borrador
      </p>
      {waiting > 0 && (
        <p>
          Asigna una cuenta con permiso de entrega para iniciar la generación.
        </p>
      )}
      {!row.required && ready > 0 && (
        <p>
          Sin exigibles en este mes. Revisa la frecuencia y el avance de
          generación.
        </p>
      )}
      <nav className="flex flex-wrap gap-x-4 text-blue-800 underline [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center">
        {waiting > 0 && (
          <>
            <Link href="/usuarios">1. Revisar accesos</Link>
            <Link href={`/empresas/${row.company_id}?tab=administracion`}>
              2. Asignar responsables
            </Link>
          </>
        )}
        <Link href={`/configuracion?tab=reglas&rulesCompany=${row.company_id}`}>
          Ver entregables
        </Link>
      </nav>
    </div>
  );
}
