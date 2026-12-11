import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Header } from "../header";

describe("Header", () => {
  it("is always dark glass with the section nav and one trial call", () => {
    render(<Header appUrl={null} />);
    const banner = screen.getByRole("banner");
    expect(banner).toHaveClass("bg-ink-950/80", "backdrop-blur-md");
    expect(within(banner).getByRole("link", { name: "Qore, página inicial" })).toHaveAttribute(
      "href",
      "/"
    );
    const [nav] = within(banner).getAllByRole("navigation", { name: "Principal" });
    expect(
      within(nav as HTMLElement)
        .getAllByRole("link")
        .map((link) => [link.textContent, link.getAttribute("href")])
    ).toEqual([
      ["Produto", "/#funcionalidades"],
      ["Como funciona", "/#como-funciona"],
      ["Planos", "/#planos"],
      ["FAQ", "/#faq"],
    ]);
    const trial = within(banner).getAllByRole("button", { name: "Testar grátis" });
    expect(trial).toHaveLength(1);
    expect(trial[0]).toHaveAttribute("data-cta", "header");
    expect(trial[0]).toHaveAttribute("aria-haspopup", "dialog");
    expect(banner).not.toHaveTextContent("Fale com nosso time");
    expect(within(banner).queryByRole("link", { name: "Entrar" })).not.toBeInTheDocument();
    expect(banner.querySelector(".scroll-progress")).toHaveAttribute("aria-hidden", "true");
  });

  it("adds Entrar as a dialog trigger with the panel signin as fallback, never Criar conta", () => {
    render(<Header appUrl="https://app.qore.com.br" />);
    screen.getAllByRole("link", { name: "Entrar" }).forEach((link) => {
      expect(link).toHaveAttribute("href", "https://app.qore.com.br/signin");
      expect(link).toHaveAttribute("aria-haspopup", "dialog");
    });
    expect(screen.queryByRole("link", { name: "Criar conta" })).not.toBeInTheDocument();
  });
});
