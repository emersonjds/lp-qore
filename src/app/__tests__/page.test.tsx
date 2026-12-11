import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ContactPage from "../contato/page";
import TenderPage, { metadata as tenderMetadata } from "../edital/page";
import HomePage from "../page";
import PrivacyPage from "../privacidade/page";

const MASCULINE_BRAND = /\b(o|ao|do|no|pelo) Qore\b/i;

describe("HomePage", () => {
  it("orders the sections as the marketing home spec, each named by its heading", () => {
    const { container } = render(<HomePage />);
    const sections = [...container.querySelectorAll<HTMLElement>("main > section[id]")];
    expect(sections.map((section) => section.id)).toEqual([
      "busca-editais",
      "funcionalidades",
      "como-funciona",
      "mercado",
      "depoimentos",
      "planos",
      "app",
      "quem-somos",
      "faq",
      "licenca-de-teste",
    ]);
    sections.forEach((section) => {
      const headingId = section.getAttribute("aria-labelledby") ?? "";
      expect(container.querySelector(`#${headingId}`)?.tagName).toMatch(/^H[12]$/);
    });
    expect(container.querySelectorAll("h1")).toHaveLength(1);
  });

  it("ships testimonials, plans and team with no preview gate", () => {
    const { container } = render(<HomePage />);
    expect(container.querySelector("[data-placeholder]")).toBeNull();
    expect(container.textContent).not.toContain("Exemplo");
  });

  it("publishes every FAQ answer, glossary included, and the plan offers as structured data", () => {
    const { container } = render(<HomePage />);
    const jsonLd = container.querySelector('script[type="application/ld+json"]')?.textContent;
    const graph: unknown = JSON.parse(jsonLd ?? "{}");
    expect(JSON.stringify(graph)).toContain("Onde a Qore funciona hoje?");
    expect(jsonLd?.match(/"@type":"Question"/g)).toHaveLength(15);
    expect(JSON.stringify(graph)).toContain("O que é pregão?");
    expect(jsonLd?.match(/"@type":"Offer"/g)).toHaveLength(3);
    expect(jsonLd).not.toMatch(/aggregateRating|"review"/);
  });

  it("drops the removed radar, tour and contact sections", () => {
    const { container } = render(<HomePage />);
    ["#radar", "#plataforma", "#para-quem-e", "#contato"].forEach((selector) =>
      expect(container.querySelector(selector)).toBeNull()
    );
  });
});

describe("TenderPage", () => {
  it("keeps the query-param preview out of the index", () => {
    expect(tenderMetadata.robots).toEqual({ index: false, follow: true });
    const { container } = render(<TenderPage />);
    expect(container.querySelector("main#conteudo")).not.toBeNull();
  });
});

describe("subpage structured data", () => {
  it.each([
    ["Falar com a gente", "https://qore.com.br/contato/", ContactPage],
    ["Política de Privacidade", "https://qore.com.br/privacidade/", PrivacyPage],
  ])("links %s back to the home in a breadcrumb", (name, url, Page) => {
    const { container } = render(<Page />);
    const jsonLd = container.querySelector('script[type="application/ld+json"]')?.textContent;
    expect(JSON.parse(jsonLd ?? "{}")).toMatchObject({
      "@type": "BreadcrumbList",
      itemListElement: [
        { position: 1, item: "https://qore.com.br/" },
        { position: 2, name, item: url },
      ],
    });
  });
});

describe("brand gender", () => {
  it.each([
    ["home", HomePage],
    ["privacy", PrivacyPage],
    ["contact", ContactPage],
  ])('always calls the brand "a Qore" on the %s page', (_page, Page) => {
    const { container } = render(<Page />);
    expect(container.innerHTML).not.toMatch(MASCULINE_BRAND);
  });
});
