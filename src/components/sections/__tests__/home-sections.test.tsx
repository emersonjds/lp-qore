import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { EndCta } from "../end-cta";
import { Faq } from "../faq";
import { Hero } from "../hero";
import { HowItWorks } from "../how-it-works";

describe("Hero", () => {
  it("states SP in the only h1 and keeps the search field under it", () => {
    const { container } = render(<Hero appUrl={null} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Veja os editais de SP que combinam com a sua empresa"
    );
    expect(screen.getByRole("search")).toBeInTheDocument();
    expect(container.querySelector("#busca")).not.toBeNull();
  });

  it("offers the team as a secondary call with the trial terms", () => {
    render(<Hero appUrl={null} />);
    const team = screen.getByRole("button", { name: "Fale com nosso time" });
    expect(team).toHaveAttribute("aria-haspopup", "dialog");
    expect(team).toHaveAttribute("data-cta", "hero");
    expect(team).toHaveAttribute("data-variant", "outline");
    expect(screen.getByText("7 dias grátis, sem cartão de crédito")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Criar conta" })).not.toBeInTheDocument();
  });

  it("links account creation when the panel is reachable", () => {
    render(<Hero appUrl="https://app.qore.com.br" />);
    expect(screen.getByRole("link", { name: "Criar conta" })).toHaveAttribute(
      "href",
      "https://app.qore.com.br/signup"
    );
  });

  it("shows an illustrative AI summary that never talks about winning chances", () => {
    const { container } = render(<Hero appUrl={null} />);
    const visual = screen.getByRole("figure", { name: "Exemplo ilustrativo de resumo de edital" });
    expect(visual.querySelectorAll("a, button, input, [tabindex]")).toHaveLength(0);
    expect(visual).toHaveTextContent("Aderência");
    expect(visual).toHaveTextContent("Exemplo ilustrativo");
    expect(visual).toHaveTextContent("Dados fictícios");
    expect(visual).toHaveTextContent("Resumo gerado por IA");
    expect(visual).toHaveTextContent("Fonte: edital, p. 12");
    expect(visual.querySelector("time")).toHaveAttribute("datetime", "2026-12-10");
    expect(container.textContent).not.toMatch(/chance/i);
  });
});

describe("HowItWorks", () => {
  it("lists the three steps from CNPJ to proposal in order", () => {
    render(<HowItWorks />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Do CNPJ à proposta em três passos"
    );
    const steps = within(screen.getByRole("list")).getAllByRole("heading", { level: 3 });
    expect(steps.map((step) => step.textContent)).toEqual([
      "Passo 1: Informe o CNPJ",
      "Passo 2: Receba o radar",
      "Passo 3: Decida e responda",
    ]);
    expect(screen.getByText("Sem formulário longo: o CNPJ é público.")).toBeInTheDocument();
  });

  it("draws the connector line with the scroll-driven grow-x motion", () => {
    const { container } = render(<HowItWorks />);
    expect(container.querySelector("[data-step-line] .grow-x")).not.toBeNull();
  });

  it("sends the visitor to the search field", () => {
    render(<HowItWorks />);
    expect(screen.getByRole("link", { name: "Buscar editais agora" })).toHaveAttribute(
      "href",
      "#busca"
    );
  });
});

describe("Faq", () => {
  it("answers fourteen questions, glossary included, and opens the trial dialog instead of navigating", () => {
    const { container } = render(<Faq />);
    expect(container.querySelectorAll("details")).toHaveLength(14);
    expect(screen.getByText("Por que só São Paulo?")).toBeInTheDocument();
    expect(screen.getByText("Como funciona a licença de teste de 7 dias?")).toBeInTheDocument();
    expect(screen.getByText("Existe aplicativo para celular?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Fale com nosso time" })).toHaveAttribute(
      "data-cta",
      "faq"
    );
  });
});

describe("EndCta", () => {
  it("names the section by its heading and holds the inline trial form", () => {
    const { container } = render(<EndCta />);
    const section = container.querySelector("section#licenca-de-teste");
    expect(section).toHaveAttribute("aria-labelledby", "end-cta-title");
    expect(
      screen.getByRole("heading", { name: "Qual edital está aberto para a sua empresa hoje?" })
    ).toBeInTheDocument();
    expect(screen.getByText("Radar montado a partir do CNPJ")).toBeInTheDocument();
    expect(container.querySelector('form[name="licenca-teste"]')).not.toBeNull();
    expect(screen.getByRole("button", { name: "Pedir licença de teste" })).toBeInTheDocument();
  });

  it("lets the visitor go back to the search first", async () => {
    render(
      <>
        <input id="busca" aria-label="campo" />
        <EndCta />
      </>
    );
    const search = screen.getByRole("link", { name: "Buscar editais" });
    expect(search).toHaveAttribute("href", "#busca");
    expect(search).toHaveAttribute("data-variant", "outline");
    await userEvent.setup().click(search);
    expect(screen.getByLabelText("campo")).toHaveFocus();
  });
});
