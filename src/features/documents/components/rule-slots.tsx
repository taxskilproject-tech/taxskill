"use client";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/atoms/button";
import { MAX_DELIVERABLES } from "@/domain/documents/constants/engine";
import { RuleSlotList } from "@/features/documents/components/rule-slot-list";
import { SlotFields } from "@/features/documents/components/slot-fields";
import type { SlotFileSummary } from "@/features/documents/types/document-ui.types";
import type { RuleSlotsProps } from "@/features/documents/types/engine-ui.types";
import { slotFileSummary } from "@/features/documents/utils/slot-file-summary";

export function RuleSlots({ maximum, slots, compact = false }: RuleSlotsProps) {
  const [count, setCount] = useState(slots?.length ?? 2);
  const [selected, setSelected] = useState(1);
  const [fileSummaries, setFileSummaries] = useState<
    (SlotFileSummary | undefined)[]
  >([]);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = root.current;
    const reveal = (event: Event) => {
      if (!(event.target instanceof Element)) return;
      const position = Number(
        event.target
          .closest("[data-form-slot]")
          ?.getAttribute("data-form-slot"),
      );
      if (position >= 1) setSelected(position);
    };
    element?.addEventListener("form-reveal", reveal);
    return () => element?.removeEventListener("form-reveal", reveal);
  }, []);
  const positions = Array.from({ length: count }, (_, index) => index + 1);
  function addFile() {
    setCount(count + 1);
    setSelected(count + 1);
  }
  function removeLast() {
    setCount(count - 1);
    setSelected(Math.min(selected, count - 1));
    setFileSummaries((current) => current.slice(0, count - 1));
  }
  function updateFileSummary(position: number, summary: SlotFileSummary) {
    setFileSummaries((current) =>
      positions.map((item) =>
        item === position ? summary : current[item - 1],
      ),
    );
  }
  const addButton = (
    <Button
      disabled={count >= MAX_DELIVERABLES}
      onClick={addFile}
      variant="secondary"
    >
      Agregar archivo
    </Button>
  );
  const removeButton = (
    <Button disabled={count <= 1} onClick={removeLast} variant="secondary">
      Quitar último archivo
    </Button>
  );
  return (
    <section
      className={
        compact
          ? "min-w-0 space-y-3 rounded-lg border border-blue-200 bg-blue-50/50 p-3"
          : "space-y-4"
      }
      ref={root}
    >
      <input name="slot_count" type="hidden" value={count} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold">Archivos requeridos</h3>
          {compact && (
            <p aria-live="polite" className="text-xs text-slate-600">
              {count} {count === 1 ? "archivo" : "archivos"}
            </p>
          )}
        </div>
        {compact && addButton}
      </div>
      {compact ? (
        <RuleSlotList
          files={positions.map(
            (position) =>
              fileSummaries[position - 1] ??
              slotFileSummary(position, slots?.[position - 1]),
          )}
          onSelect={setSelected}
          selected={selected}
        />
      ) : (
        <>
          <p className="text-sm text-zinc-600">
            Cada archivo se revisa individualmente. Todos deben aprobarse para
            completar la obligación.
          </p>
          <nav
            aria-label="Archivos requeridos"
            className="flex flex-wrap gap-1"
          >
            {positions.map((position) => (
              <Button
                key={position}
                aria-pressed={selected === position}
                onClick={() => setSelected(position)}
                variant={selected === position ? "primary" : "secondary"}
              >
                Archivo {position}
              </Button>
            ))}
          </nav>
        </>
      )}
      <div>
        {positions.map((position) => (
          <div
            key={position}
            data-form-slot={position}
            hidden={selected !== position}
          >
            <SlotFields
              compact={compact}
              maximum={maximum}
              position={position}
              spec={slots?.[position - 1]}
              onSummaryChange={
                compact
                  ? (summary) => updateFileSummary(position, summary)
                  : undefined
              }
            />
          </div>
        ))}
      </div>
      {(!compact || count > 1) && (
        <div className="flex flex-wrap gap-3">
          {!compact && addButton}
          {removeButton}
        </div>
      )}
    </section>
  );
}
