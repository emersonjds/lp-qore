import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Header } from "../header";

describe("Header", () => {
  it("offers only the access request while the panel is not reachable", () => {
    render(<Header appUrl={null} />);
    const banner = screen.getByRole("banner");
    expect(within(banner).getByRole("link", { name: "Qore, página inicial" })).toHaveAttribute(
      "href",
      "/"
    );
    expect(within(banner).getByRole("button", { name: "Receber acesso" })).toBeInTheDocument();
    expect(within(banner).queryByRole("link", { name: "Entrar" })).not.toBeInTheDocument();
    expect(within(banner).queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("links to the panel sign-in and sign-up when it is reachable", () => {
    render(<Header appUrl="https://app.qore.com.br" />);
    expect(screen.getByRole("link", { name: "Entrar" })).toHaveAttribute(
      "href",
      "https://app.qore.com.br/signin"
    );
    expect(screen.getByRole("link", { name: "Criar conta" })).toHaveAttribute(
      "href",
      "https://app.qore.com.br/signup"
    );
    expect(screen.queryByRole("button", { name: "Receber acesso" })).not.toBeInTheDocument();
  });
});
