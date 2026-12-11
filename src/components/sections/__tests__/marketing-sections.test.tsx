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
  it("presents the app as available, with store badges that open the trial dialog", () => {
    const { container } = render(<AppTeaser />);
    const section = container.querySelector("section#app");
    expect(section).toHaveAttribute("aria-labelledby", "app-title");
    expect(section).toHaveClass("bg-mesh-forest");
    expect(screen.getByRole("heading", { level: 2, name: "A Qore no seu bolso" })).toBeVisible();
    [
      "Escaneie e envie em PDF",
      "Assine declarações e propostas",
      "Avisos de prazo e de sessão",
      "Certidões e habilitação na mão",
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
