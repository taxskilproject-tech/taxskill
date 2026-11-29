import { describe, expect, it } from "vitest";

import { TAX_REGIMES } from "@/domain/company-profile/constants/regimes";
import {
  documentaryProfileSchema,
  taxRegimeSchema,
} from "@/domain/company-profile/contracts/profile.schema";
import {
  appliesToProfile,
  documentCondition,
  emptyChecklist,
  parseChecklist,
} from "@/domain/company-profile/utils/profile";
import type { CatalogRow } from "@/domain/documents/types/document.types";
import {
  applyTemplateDeadlines,
  catalogTemplateItem,
  templateDeadline,
} from "@/features/deliverable-templates/utils/template-presentation";

const planilla: CatalogRow = {
  id: "12345678-1234-4234-8234-123456789012",
  code: "laboral_planilla",
  name: "Planilla",
  module: "laboral_general",
  category: "laboral_general",
  active: true,
  description: null,
  suggested_formats: ["pdf"],
  revision: 0,
  deleted_at: null,
  deletion_reason: null,
};

describe("H09: perfil documental cerrado", () => {
  it.each(TAX_REGIMES)("acepta $code", ({ code }) => {
    expect(taxRegimeSchema.parse(code)).toBe(code);
  });
  it("rechaza texto libre y empieza sin opciones preseleccionadas", () => {
    expect(taxRegimeSchema.safeParse("Régimen inventado").success).toBe(false);
    const checklist = emptyChecklist();
    expect(checklist).toMatchObject({
      plame: false,
      afp: false,
      igv_renta: false,
      health_coverage: "",
    });
    expect(parseChecklist(checklist).success).toBe(false);
  });
  it("requiere cobertura explícita al habilitar PLAME", () => {
    expect(parseChecklist({ ...emptyChecklist(), plame: true }).success).toBe(
      false,
    );
    expect(
      parseChecklist({ ...emptyChecklist(), igv_renta: true }).success,
    ).toBe(true);
  });
  it.each(["none", "sis", "essalud"] as const)(
    "cobertura %s excluye las otras alternativas",
    (coverage) => {
      const profile = documentaryProfileSchema.parse({
        schema_version: 1,
        plame: true,
        afp: true,
        igv_renta: false,
        health_coverage: coverage,
      });
      expect(appliesToProfile(profile, "tributario")).toBe(false);
      expect(appliesToProfile(profile, "laboral_general", "afp")).toBe(true);
      expect(appliesToProfile(profile, "laboral_general", "sis")).toBe(
        coverage === "sis",
      );
      expect(appliesToProfile(profile, "laboral_general", "essalud")).toBe(
        coverage === "essalud",
      );
    },
  );
  it("rechaza AFP sin PLAME y campos de perfil desconocidos", () => {
    const profile = {
      schema_version: 1,
      plame: false,
      afp: true,
      igv_renta: true,
      health_coverage: "none",
    };
    expect(documentaryProfileSchema.safeParse(profile).success).toBe(false);
    expect(
      documentaryProfileSchema.safeParse({
        ...profile,
        afp: false,
        other: true,
      }).success,
    ).toBe(false);
  });
  it("clasifica seguros sin inventar entregables ONP", () => {
    expect(
      documentCondition("laboral_reporte_essalud", "laboral_general"),
    ).toBe("essalud");
    expect(documentCondition("laboral_planilla_afp", "laboral_general")).toBe(
      "afp",
    );
    expect(documentCondition("tributario_pdt", "tributario")).toBe("always");
  });
  it("expresa el vencimiento sin confundirlo con el inicio", () => {
    const { configuration } = catalogTemplateItem(planilla, 1);
    expect(templateDeadline(configuration)).toBe("Sin plazo");
    expect(
      templateDeadline({
        ...configuration,
        frequency: "quincenal",
        deadline_offset_days: 0,
      }),
    ).toBe("Al cierre del periodo");
    expect(
      templateDeadline({
        ...configuration,
        frequency: "eventual",
        deadline_offset_days: 1,
      }),
    ).toBe("1 día después del evento");
    expect(
      templateDeadline({
        ...configuration,
        frequency: "unica",
        anchor_date: "2026-11-28",
        deadline_offset_days: 0,
      }),
    ).toBe("Vence el 28/11/2026");
  });
});

it("aplica un plazo común solo a los recurrentes seleccionados que aún lo necesitan", () => {
  const base = catalogTemplateItem(planilla, 1);
  const monthly = {
    ...base,
    configuration: { ...base.configuration, frequency: "mensual" as const },
  };
  const other = { ...monthly, code: "other" };
  const existing = {
    ...monthly,
    code: "existing",
    configuration: { ...monthly.configuration, deadline_offset_days: 2 },
  };
  const eventual = {
    ...monthly,
    code: "eventual",
    configuration: {
      ...monthly.configuration,
      frequency: "eventual" as const,
    },
  };
  const excluded = { ...monthly, code: "excluded", included: false };
  const items = [monthly, other, existing, eventual, excluded];
  const updated = applyTemplateDeadlines(
    items,
    [monthly, existing, eventual, excluded],
    0,
  );
  const deadlines = updated.map(
    (item) => item.configuration.deadline_offset_days,
  );
  expect(deadlines).toEqual([0, null, 2, null, null]);
  expect(monthly.configuration.deadline_offset_days).toBeNull();
});
