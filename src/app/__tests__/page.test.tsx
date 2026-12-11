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
      "cobertura",
      "funcionalidades",
      "como-funciona",
      "mercado",
      "faq",
      "licenca-de-teste",
    ]);
    sections.forEach((section) => {
      const headingId = section.getAttribute("aria-labelledby") ?? "";
      expect(container.querySelector(`#${headingId}`)?.tagName).toMatch(/^H[12]$/);
    });
    expect(container.querySelectorAll("h1")).toHaveLength(1);
  });

  it("ships no example content without the preview flag", () => {
    const { container } = render(<HomePage />);
    expect(container.querySelector("[data-placeholder]")).toBeNull();
    expect(container.querySelector("#planos")).toBeNull();
  });

  it("publishes the ten FAQ answers as structured data", () => {
    const { container } = render(<HomePage />);
    const jsonLd = container.querySelector('script[type="application/ld+json"]')?.textContent;
    const graph: unknown = JSON.parse(jsonLd ?? "{}");
    expect(JSON.stringify(graph)).toContain("Por que só São Paulo?");
    expect(jsonLd?.match(/"@type":"Question"/g)).toHaveLength(10);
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
