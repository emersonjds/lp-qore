import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { marketStats } from "@/config/market-data";
import { MarketData } from "../market-data";

describe("MarketData", () => {
  it("keeps a primary source and a verification date on every number", () => {
    expect(marketStats).toHaveLength(4);
    marketStats.forEach((stat) => {
      expect(stat.source).toMatch(/^Fonte: /);
      expect(stat.sourceUrl).toMatch(/^https:\/\//);
      expect(stat.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });

  it("renders each final number with its source caption", () => {
    const { container } = render(<MarketData />);
    const figures = [...container.querySelectorAll("figure")];
    expect(figures).toHaveLength(marketStats.length);
    figures.forEach((figure, index) => {
      const stat = marketStats[index];
      expect(figure).toHaveTextContent(stat?.value ?? "missing");
      expect(figure.querySelector("figcaption")).toHaveTextContent(stat?.source ?? "missing");
      expect(figure.querySelector("figcaption a")).toHaveAttribute("href", stat?.sourceUrl);
    });
    expect(
      screen.getByText("Os números são nacionais. A Qore cobre os editais do estado de São Paulo.")
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver editais abertos em SP" })).toHaveAttribute(
      "href",
      "#busca"
    );
  });
});
