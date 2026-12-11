import { existsSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FORBIDDEN_TERMS } from "../../../../tests/forbidden-terms";
import { About } from "../about";
import { AppTeaser } from "../app-teaser";
import { Plans } from "../plans";

const LAUNCH_CONDITION =
  "Lançamento: 20% de desconto por 12 meses para contratos fechados até 30/06/2027. Depois, vale a tabela.";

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
  it("presents the app as available, with store badges that open the trial dialog", () => {
    const { container } = render(<AppTeaser />);
    const section = container.querySelector("section#app");
    expect(section).toHaveAttribute("aria-labelledby", "app-title");
    expect(section).toHaveClass("bg-mesh-forest");
    expect(screen.getByRole("heading", { level: 2, name: "A Qore no seu bolso" })).toBeVisible();
    expect(screen.getByText("No aplicativo:")).toBeInTheDocument();
    [
      "Escaneie documentos direto para PDF",
      "Assinatura eletrônica com certificado em nuvem",
      "Receba push de prazo e de sessão",
      "Veja cada certidão e quando ela vence",
    ].forEach((feature) => expect(screen.getByText(feature)).toBeInTheDocument());
    ["Baixe na App Store", "Disponível no Google Play"].forEach((name) =>
      expect(screen.getByRole("button", { name })).toHaveAttribute("data-cta", "app")
    );
    expect(container.textContent).not.toMatch(/em breve|a caminho|enquanto ele|exemplo|fictício/i);
  });

  it("rotates four app screens with realistic content inside the phone", () => {
    const { container } = render(<AppTeaser />);
    expect(screen.getByRole("group", { name: "Telas do aplicativo da Qore" })).toBeInTheDocument();
    expect(
      [...container.querySelectorAll('[aria-roledescription="slide"]')].map((slide) =>
        slide.getAttribute("aria-label")
      )
    ).toEqual([
      "Tela 1 de 4: Radar de editais",
      "Tela 2 de 4: Scanner de documentos",
      "Tela 3 de 4: Assinatura eletrônica",
      "Tela 4 de 4: Prazos e sessão",
    ]);
    [
      "3 editais novos combinam com sua empresa",
      "Recorte automático",
      "Salvo como PDF e anexado à habilitação do Pregão 45/2026",
      "Declaração de inexistência de fatos impeditivos",
      "Confirmado com Face ID",
      "Sessão pública começa em 30 min",
      "Vence em 5 dias",
      "Renovar",
    ].forEach((text) => expect(container.textContent).toContain(text));
  });

  it("uses no forbidden term", () => {
    const { container } = render(<AppTeaser />);
    FORBIDDEN_TERMS.forEach((term) =>
      expect(container.textContent?.toLowerCase()).not.toContain(term.toLowerCase())
    );
  });
});

describe("About", () => {
  it("ships the mission, three values and the real team with illustrated avatars", () => {
    const { container } = render(<About />);
    expect(container.querySelector("section#quem-somos")).toHaveAttribute(
      "aria-labelledby",
      "about-title"
    );
    expect(screen.getByText(/A Qore dá à pequena e à média empresa a clareza/)).toBeInTheDocument();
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
