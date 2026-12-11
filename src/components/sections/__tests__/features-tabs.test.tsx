import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { featureTabs } from "@/config/features";
import { FeaturesTabs } from "../features-tabs";

describe("FeaturesTabs", () => {
  it("offers the six screens as tabs", () => {
    render(<FeaturesTabs tabs={featureTabs} />);
    expect(screen.getAllByRole("tab").map((tab) => tab.firstChild?.textContent)).toEqual([
      "Radar de editais",
      "Resumo do edital",
      "Checklist de habilitação",
      "Prazos e certidões",
      "Proposta",
      "Equipe",
    ]);
  });

  it("shows the first screen and hides the others after hydration", () => {
    render(<FeaturesTabs tabs={featureTabs} />);
    expect(screen.getByRole("tab", { name: "Radar de editais" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByRole("tabpanel", { name: "Radar de editais" })).not.toHaveAttribute("inert");
    expect(
      screen.getByRole("tabpanel", { name: "Resumo do edital", hidden: true })
    ).toHaveAttribute("inert");
  });

  it("switches screens on click", async () => {
    const user = userEvent.setup();
    render(<FeaturesTabs tabs={featureTabs} />);
    await user.click(screen.getByRole("tab", { name: "Checklist de habilitação" }));
    expect(screen.getByRole("tab", { name: "Checklist de habilitação" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByRole("tabpanel", { name: "Checklist de habilitação" })).not.toHaveClass(
      "invisible"
    );
  });

  it("moves between tabs with the arrow, Home and End keys", async () => {
    const user = userEvent.setup();
    render(<FeaturesTabs tabs={featureTabs} />);
    screen.getByRole("tab", { name: "Radar de editais" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Resumo do edital" })).toHaveFocus();
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Equipe" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Radar de editais" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}{Home}");
    expect(screen.getByRole("tab", { name: "Radar de editais" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
  });

  it.each([
    ["Radar de editais", "Editais abertos que combinam com o CNPJ"],
    ["Resumo do edital", "Resumo do edital"],
    ["Checklist de habilitação", "Documentos que o edital pede"],
    ["Prazos e certidões", "Linha do tempo do pregão"],
    ["Proposta", "Pasta da proposta"],
    ["Equipe", "Prazos da equipe"],
  ])("draws the %s screen as an illustrative simulated window", (label, heading) => {
    render(<FeaturesTabs tabs={featureTabs} />);
    const panel = screen.getByRole("tabpanel", { name: label, hidden: true });
    const window = within(panel).getByRole("figure", { hidden: true });
    expect(
      within(window).getByRole("heading", { name: heading, hidden: true })
    ).toBeInTheDocument();
  });

  it("counts the team KPIs up and staggers the radar rows", () => {
    render(<FeaturesTabs tabs={featureTabs} />);
    const team = screen.getByRole("tabpanel", { name: "Equipe", hidden: true });
    expect(
      [...team.querySelectorAll("[data-count-up]")].map((counter) => counter.textContent)
    ).toEqual(["12", "4", "3"]);
    const radar = screen.getByRole("tabpanel", { name: "Radar de editais" });
    expect(radar.querySelectorAll("[data-screen-row]").length).toBeGreaterThan(0);
    expect(radar).toHaveAttribute("data-screen-active");
    expect(
      screen.getByRole("tabpanel", { name: "Resumo do edital", hidden: true })
    ).not.toHaveAttribute("data-screen-active");
  });

  it("renders every screen visibly before JavaScript runs, without screenshots", () => {
    const html = renderToString(<FeaturesTabs tabs={featureTabs} />);
    expect(html).not.toContain("invisible");
    expect(html).not.toContain("<img");
    expect(html.match(/<figure/g)).toHaveLength(6);
  });
});
