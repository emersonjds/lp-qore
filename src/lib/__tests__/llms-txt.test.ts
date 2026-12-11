import { describe, expect, it } from "vitest";
import { faqItems } from "@/config/faq";
import { marketStats } from "@/config/market-data";
import { placeholderBlocks, placeholderStrings } from "@/config/placeholders";
import { buildLlmsFullTxt, buildLlmsTxt } from "../llms-txt";

const SITE_URL = "https://preview.qore.com.br";
const summary = buildLlmsTxt(SITE_URL);
const full = buildLlmsFullTxt(SITE_URL);

describe("buildLlmsTxt", () => {
  it("opens with the name and a one-line blockquote summary, per llmstxt.org", () => {
    const [title, blank, quote] = summary.split("\n");
    expect(title).toBe("# Qore");
    expect(blank).toBe("");
    expect(quote).toMatch(/^> .*PNCP/);
  });

  it("says who it is for, the SP-only coverage, how it works and the free trial", () => {
    expect(summary).toContain("## Para quem é");
    expect(summary).toContain("quem vende ao governo");
    expect(summary).toContain("Cobertura: estado de São Paulo.");
    expect(summary).toContain("1. Informe o CNPJ:");
    expect(summary).toContain("7 dias grátis, sem cartão de crédito");
  });

  it("links canonical pages from the site origin, including the full file", () => {
    expect(summary).toContain(`[Buscar editais abertos em SP](${SITE_URL}/#busca)`);
    expect(summary).toContain(`${SITE_URL}/?q={termo}`);
    expect(summary).toContain(`(${SITE_URL}/contato/)`);
    expect(summary).toContain(`(${SITE_URL}/privacidade/)`);
    expect(summary).toContain(`(${SITE_URL}/llms-full.txt)`);
  });
});

describe("buildLlmsFullTxt", () => {
  it("answers every FAQ question in full", () => {
    faqItems.forEach((item) => {
      expect(full).toContain(`### ${item.question}\n\n${item.answer}`);
    });
  });

  it("cites every market figure with its source URL and check date", () => {
    marketStats.forEach((stat) => {
      expect(full).toContain(`${stat.value} ${stat.label}`);
      expect(full).toContain(stat.sourceUrl);
      expect(full).toContain(stat.checkedOn);
    });
  });

  it("describes the features", () => {
    expect(full).toContain("## Funcionalidades");
    expect(full).toContain("- Os editais certos chegam até você:");
  });
});

describe("llms files", () => {
  it("never carry example content (testimonials, plans, team)", () => {
    const fakeStrings = placeholderStrings(placeholderBlocks);
    expect(fakeStrings.length).toBeGreaterThan(0);
    [summary, full].forEach((text) =>
      expect(fakeStrings.filter((fake) => text.includes(fake))).toEqual([])
    );
    expect(full).not.toMatch(/Exemplo|Planos/);
  });
});
