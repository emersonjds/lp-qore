import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { placeholderCopy } from "@/config/placeholders";
import { plans } from "@/config/plans";
import { FORBIDDEN_TERMS } from "../../../../tests/forbidden-terms";
import { About } from "../about";
import { AppTeaser } from "../app-teaser";
import { Plans } from "../plans";

afterEach(() => vi.unstubAllEnvs());

describe("Plans", () => {
  it("lists Essencial, Profissional and Consultoria in reading order with config prices", () => {
    expect(plans.placeholder).toBe(true);
    const { container } = render(<Plans items={plans.items} />);
    expect(container.querySelector("section#planos")).toHaveAttribute(
      "aria-labelledby",
      "plans-title"
    );
    expect(
      screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)
    ).toEqual(["Essencial", "Profissional", "Consultoria"]);
    expect(screen.getAllByText("R$ 000")).toHaveLength(3);
    expect(screen.getByText("Mais escolhido")).toBeInTheDocument();
    expect(screen.getByText("Exemplo: valores e limites ainda não definidos")).toBeInTheDocument();
  });

  it("opens the trial dialog from every plan with the same label and the plan prefilled", () => {
    render(<Plans items={plans.items} />);
    const ctas = screen.getAllByRole("button", { name: "Fale com nosso time" });
    expect(ctas).toHaveLength(4);
    ctas.forEach((cta) => expect(cta).toHaveAttribute("aria-haspopup", "dialog"));
    expect(ctas.slice(0, 3).map((cta) => cta.getAttribute("data-cta"))).toEqual([
      "plan",
      "plan",
      "plan",
    ]);
  });

  it("uses no forbidden term", () => {
    const { container } = render(<Plans items={plans.items} />);
    FORBIDDEN_TERMS.filter((term) => term !== placeholderCopy.badgePrefix).forEach((term) =>
      expect(container.textContent?.toLowerCase()).not.toContain(term.toLowerCase())
    );
  });
});

describe("AppTeaser", () => {
  it("shows inert store badges that say Em breve and never promise a download", () => {
    const { container } = render(<AppTeaser />);
    expect(container.querySelector("section#app")).toHaveAttribute("aria-labelledby", "app-title");
    const badges = [...container.querySelectorAll("[data-store-badge]")];
    expect(badges).toHaveLength(2);
    badges.forEach((badge) => {
      expect(badge.tagName).toBe("SPAN");
      expect(badge.closest("a, button")).toBeNull();
      expect(badge).toHaveTextContent(/Em breve/);
    });
    expect(container.textContent).not.toMatch(/baixe|disponível|já está/i);
    expect(
      screen.getByRole("img", { name: "Ilustração do aplicativo da Qore em um celular" })
    ).toBeInTheDocument();
    expect(screen.getByText("O que vem:")).toBeInTheDocument();
  });
});

describe("About", () => {
  it("ships the mission and values without the example team", () => {
    const { container } = render(<About />);
    expect(container.querySelector("section#quem-somos")).toHaveAttribute(
      "aria-labelledby",
      "about-title"
    );
    expect(
      screen.getByText(/A Qore existe para que a pequena e a média empresa/)
    ).toBeInTheDocument();
    const values = screen.getAllByRole("list")[0];
    expect(within(values).getAllByRole("listitem")).toHaveLength(3);
    expect(container.querySelector("[data-placeholder]")).toBeNull();
    expect(screen.queryByText("Nome Exemplo 1")).not.toBeInTheDocument();
  });

  it("previews four example team cards with the flag on", () => {
    vi.stubEnv("NEXT_PUBLIC_SHOW_PLACEHOLDERS", "true");
    render(<About />);
    expect(screen.getAllByText("Exemplo: pessoa fictícia")).toHaveLength(4);
    expect(screen.getByText("Nome Exemplo 4")).toBeInTheDocument();
  });
});
