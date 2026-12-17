// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { Pagination } from "@/features/access/components/pagination";
import { readPages } from "@/features/access/repositories/pages";
import { PreparationGuide } from "@/features/reporting/components/preparation-guide";
import { affectedQueries } from "@/lib/query/utils/affected-queries";
afterEach(cleanup);
it("corrige una página antigua sin mostrar totales imposibles", () => {
  const onPage = vi.fn();
  render(<Pagination page={2} count={6} onPage={onPage} />);
  expect(onPage).toHaveBeenCalledWith(1);
  expect(screen.queryByText(/2 de 1/)).toBeNull();
});
it("conserva el último miembro después de mil filas", async () => {
  const rows = Array.from({ length: 1001 }, (_, i) => i);
  expect(await readPages(async (a, b) => rows.slice(a, b + 1))).toEqual(rows);
});
it("una carga actualiza las entregas y conserva directorios y otras sesiones", () => {
  const match = affectedQueries("upload", "a", "org");
  const key = ["scope", JSON.stringify(["a", "org", "all", "all"])];
  expect(match([...key, "reporting:pending_deliveries"])).toBe(true);
  expect(match([...key, "directory"])).toBe(false);
  expect(
    match([
      "scope",
      JSON.stringify(["a", "other", "all"]),
      "reporting:documents",
    ]),
  ).toBe(false);
});
it("un aviso leído solo actualiza avisos documentales y auditoría", () => {
  const match = affectedQueries("MarkNotificationRead", "a", "org");
  const key = ["scope", JSON.stringify(["a", "org", "all"])];
  expect(match([...key, "activities:unread_count"])).toBe(true);
  expect(match([...key, "documents:detail"])).toBe(false);
});
it("ofrece la asignación de responsables solo con preparación administrativa", () => {
  const row = {
    company_id: "company",
    company_name: "Empresa",
    pending: 0,
    late: 0,
    on_time: 0,
    approved: 0,
    required: 0,
  };
  const view = render(<PreparationGuide row={row} />);
  expect(screen.queryByRole("link")).toBeNull();
  view.rerender(
    <PreparationGuide
      row={{
        ...row,
        preparation: { waiting: 4, paused: 0, ready: 0, scheduled: 0 },
      }}
    />,
  );
  expect(
    screen
      .getByRole("link", { name: /Asignar responsables/ })
      .getAttribute("href"),
  ).toBe("/empresas/company?tab=administracion");
});
