import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { marketContent, marketStats } from "@/config/market-data";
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

  it("sets the market on a dark band with the first number dominant", () => {
    const { container } = render(<MarketData />);
    expect(container.querySelector("section#mercado")).toHaveAttribute("data-tone", "dark");
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "O governo compra mais de R$ 1 tri por ano. Tudo fica no PNCP."
    );
    const values = [...container.querySelectorAll("figure [data-stat-value]")];
    expect(values).toHaveLength(4);
    expect(values[0]).toHaveClass("text-display-stat", "text-gradient-luz");
    values.slice(1).forEach((value) => expect(value).not.toHaveClass("text-display-stat"));
  });

  it("shows each stat without footnote marks and cites the source once", () => {
    const { container } = render(<MarketData />);
    const figures = [...container.querySelectorAll("figure")];
    expect(figures).toHaveLength(marketStats.length);
    figures.forEach((figure, index) => {
      const stat = marketStats[index];
      expect(figure).toHaveTextContent(stat?.value ?? "missing");
      expect(figure).toHaveTextContent(stat?.label ?? "missing");
      expect(figure.querySelector("sup")).toBeNull();
    });
    expect(container.querySelector("[data-market-footnotes]")).toBeNull();
    expect(screen.getByRole("link", { name: marketContent.source })).toHaveAttribute(
      "href",
      marketContent.sourceUrl
    );
  });

  it("drops the legal-date lead and the SP closing line, keeping the search link", () => {
    const { container } = render(<MarketData />);
    expect(container).not.toHaveTextContent("Desde 30/12/2023");
    expect(container).not.toHaveTextContent("Os números são do país inteiro");
    expect(screen.getByRole("link", { name: "Ver editais abertos" })).toHaveAttribute(
      "href",
      "#busca"
    );
  });
});
