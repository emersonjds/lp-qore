import { describe, expect, it } from "vitest";
import { findPlaceholderLeaks } from "../placeholder-scan";

const cleanHtml = '<main><h2 id="mercado-title">Mercado</h2><p>Exemplo ilustrativo</p></main>';

describe("findPlaceholderLeaks", () => {
  it("passes a page without example content", () => {
    expect(findPlaceholderLeaks(cleanHtml, ["Mariana Teixeira Ramos"], "Exemplo:")).toEqual([]);
  });

  it("reports the frame attribute, the badge and every fake string found", () => {
    const leakyHtml =
      '<div data-placeholder="true"><span>Exemplo: depoimento fictício</span><p>Mariana Teixeira Ramos</p></div>';
    expect(findPlaceholderLeaks(leakyHtml, ["Mariana Teixeira Ramos", ""], "Exemplo:")).toEqual([
      "data-placeholder",
      "Exemplo:",
      "Mariana Teixeira Ramos",
    ]);
  });
});
