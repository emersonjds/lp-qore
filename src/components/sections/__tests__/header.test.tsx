import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Header } from "../header";

describe("Header", () => {
  it("offers only the team contact while the panel is not reachable", () => {
    render(<Header appUrl={null} />);
    const banner = screen.getByRole("banner");
    expect(within(banner).getByRole("link", { name: "Qore, página inicial" })).toHaveAttribute(
      "href",
      "/"
    );
    const team = within(banner).getByRole("button", { name: "Fale com nosso time" });
    expect(team).toHaveAttribute("aria-haspopup", "dialog");
    expect(team).toHaveAttribute("data-cta", "header");
    expect(team).toHaveAttribute("data-variant", "outline");
    expect(within(banner).queryByRole("link", { name: "Entrar" })).not.toBeInTheDocument();
    expect(within(banner).queryByRole("link", { name: "Criar conta" })).not.toBeInTheDocument();
    expect(within(banner).queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("adds sign-in and sign-up when the panel is reachable, hiding sign-up below md", () => {
    render(<Header appUrl="https://app.qore.com.br" />);
    expect(screen.getByRole("link", { name: "Entrar" })).toHaveAttribute(
      "href",
      "https://app.qore.com.br/signin"
    );
    const signUp = screen.getByRole("link", { name: "Criar conta" });
    expect(signUp).toHaveAttribute("href", "https://app.qore.com.br/signup");
    expect(signUp).toHaveClass("hidden", "md:inline-flex");
    expect(screen.getByRole("button", { name: "Fale com nosso time" })).toBeInTheDocument();
  });
});
