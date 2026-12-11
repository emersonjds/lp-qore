import { existsSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FORBIDDEN_TERMS } from "../../../../tests/forbidden-terms";
import { About } from "../about";
import { AppTeaser } from "../app-teaser";
import { Plans } from "../plans";

const LAUNCH_CONDITION =
  "20% nos primeiros 12 meses para contratos fechados até 30/06/2027. Depois, vale a tabela.";

describe("Plans", () => {
  it("lists Essencial, Profissional and Consultoria with struck list price and launch price", () => {
    const { container } = render(<Plans />);
    expect(container.querySelector("section#planos")).toHaveAttribute(
      "aria-labelledby",
      "plans-title"
    );
    expect(
      screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)
    ).toEqual(["Essencial", "Profissional", "Consultoria"]);
    const struck = [...container.querySelectorAll("s")].map((price) =>
      price.textContent?.replace(/\s/g, " ")
    );
    expect(struck).toEqual(["R$ 199,00", "R$ 399,00", "R$ 199,00"]);
    const text = container.textContent?.replace(/\s/g, " ") ?? "";
    ["R$ 159,20", "R$ 319,20"].forEach((price) => expect(text).toContain(price));
    expect(text).toContain("por CNPJ");
    expect(screen.getAllByText("-20%")).toHaveLength(3);
    expect(screen.getByText(LAUNCH_CONDITION)).toBeInTheDocument();
    expect(screen.getByText("Mais escolhido")).toBeInTheDocument();
    expect(screen.getByText("Mínimo de 5 CNPJs")).toBeInTheDocument();
  });

  it("opens the trial dialog from each plan with its own label and plan", () => {
    render(<Plans />);
    [
      ["Testar o Essencial", "essencial"],
      ["Testar o Profissional", "profissional"],
      ["Testar a Consultoria", "consultoria"],
    ].forEach(([name, plan]) => {
      const cta = screen.getByRole("button", { name });
      expect(cta).toHaveAttribute("aria-haspopup", "dialog");
      expect(cta).toHaveAttribute("data-cta", "plan");
      expect(cta.closest("[data-plan]")).toHaveAttribute("data-plan", plan);
    });
    expect(screen.getByRole("link", { name: "Fale com nosso time" })).toHaveAttribute(
      "href",
      "/contato/"
    );
  });

  it("uses no forbidden term", () => {
    const { container } = render(<Plans />);
    FORBIDDEN_TERMS.forEach((term) =>
      expect(container.textContent?.toLowerCase()).not.toContain(term.toLowerCase())
    );
  });
});

describe("AppTeaser", () => {
  it("shows inert store badges on the forest band and never promises a download", () => {
    const { container } = render(<AppTeaser />);
    const section = container.querySelector("section#app");
    expect(section).toHaveAttribute("aria-labelledby", "app-title");
    expect(section).toHaveClass("bg-mesh-forest");
    ["App Store, em breve", "Google Play, em breve"].forEach((name) => {
      const badge = screen.getByRole("img", { name });
      expect(badge.closest("a, button")).toBeNull();
    });
    expect(container.textContent).not.toMatch(/baixe|disponível|já está|exemplo/i);
    expect(
      screen.getByRole("img", { name: "Ilustração do aplicativo da Qore em um celular" })
    ).toBeInTheDocument();
    expect(screen.getByText("O que vem:")).toBeInTheDocument();
  });
});

describe("About", () => {
  it("ships the mission, three values and the real team with illustrated avatars", () => {
    const { container } = render(<About />);
    expect(container.querySelector("section#quem-somos")).toHaveAttribute(
      "aria-labelledby",
      "about-title"
    );
    expect(
      screen.getByText(/A Qore existe para que a pequena e a média empresa/)
    ).toBeInTheDocument();
    const [values, team] = screen.getAllByRole("list");
    expect(within(values).getAllByRole("listitem")).toHaveLength(3);
    expect(
      within(team)
        .getAllByRole("heading", { level: 3 })
        .map((name) => name.textContent)
    ).toEqual(["Emerson Silva", "Jairo Iglesias", "Flávio Márcio de Sousa", "Wellington"]);
    expect(screen.getByText("Produto e especialista em licitações")).toBeInTheDocument();
    team.querySelectorAll("img").forEach((avatar) => {
      expect(avatar).toHaveAttribute("alt", "");
      expect(existsSync(join(process.cwd(), "public", avatar.getAttribute("src") ?? ""))).toBe(
        true
      );
    });
    expect(team.querySelectorAll("img")).toHaveLength(4);
    expect(container.textContent).not.toMatch(/Nome Exemplo|Exemplo/);
  });
});
