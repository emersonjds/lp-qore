import { describe, expect, it } from "vitest";
import { toSentenceCase } from "../tender-title";

describe("toSentenceCase", () => {
  it("turns an all-caps PNCP title into sentence case", () => {
    expect(toSentenceCase("AQUISIÇÃO DE UNIFORME ESCOLAR, CONFORME TERMO DE REFERÊNCIA.")).toBe(
      "Aquisição de uniforme escolar, conforme termo de referência."
    );
  });

  it("keeps acronyms and roman numerals in upper case", () => {
    expect(
      toSentenceCase("PREGÃO Nº 12 PARA ME/EPP - LOTE II, SERVIÇOS DE TI (CNPJ) EM SP VIA PNCP")
    ).toBe("Pregão Nº 12 para ME/EPP - lote II, serviços de TI (CNPJ) em SP via PNCP");
  });

  it("leaves a title that already has lower case untouched", () => {
    expect(toSentenceCase("Aquisição de PNEUS para a frota")).toBe(
      "Aquisição de PNEUS para a frota"
    );
  });
});
