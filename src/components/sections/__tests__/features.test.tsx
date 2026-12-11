import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { featureTabs } from "@/config/features";
import { Features } from "../features";

describe("Features", () => {
  it("presents six screens in the agreed order", () => {
    render(<Features />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Uma tela para cada etapa da licitação"
    );
    expect(featureTabs.map((tab) => tab.id)).toEqual([
      "radar",
      "resumo",
      "checklist",
      "prazos",
      "proposta",
      "equipe",
    ]);
  });

  it("marks every simulated window as illustrative with fictional data", () => {
    const { container } = render(<Features />);
    const windows = [...container.querySelectorAll("figure")];
    expect(windows).toHaveLength(6);
    windows.forEach((window) => {
      expect(window).toHaveTextContent("Exemplo ilustrativo");
      expect(window).toHaveTextContent("Dados fictícios");
    });
  });

  it("labels the AI summary with its source and generation date", () => {
    render(<Features />);
    const panel = screen.getByRole("tabpanel", { name: "Resumo do edital", hidden: true });
    expect(panel).toHaveTextContent(/gerado por IA/);
    expect(panel).toHaveTextContent("Fonte:");
    expect(panel.querySelector("time")).toHaveAttribute("datetime", "2026-12-10");
  });

  it("explains each screen with a description and three bullets", () => {
    render(<Features />);
    featureTabs.forEach((tab) => {
      const panel = screen.getByRole("tabpanel", { name: tab.label, hidden: true });
      expect(within(panel).getAllByRole("listitem", { hidden: true }).length).toBeGreaterThan(2);
      expect(panel).toHaveTextContent(tab.description);
    });
    expect(document.body.textContent).not.toMatch(/chance de vit/i);
  });
});
