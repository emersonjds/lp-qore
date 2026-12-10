import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { EndCta } from "../end-cta";
import { Faq } from "../faq";
import { Hero } from "../hero";
import { HowItWorks } from "../how-it-works";

describe("Hero", () => {
  it("states SP in the only h1 and puts the search right under it", () => {
    render(<Hero />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Encontre editais abertos em SP para sua empresa"
    );
    expect(
      screen.getByText("Veja editais reais do PNCP em segundos. Sem cadastro.")
    ).toBeInTheDocument();
    expect(screen.getByRole("search")).toBeInTheDocument();
  });
});

describe("HowItWorks", () => {
  it("lists the three steps in order", () => {
    render(<HowItWorks />);
    const steps = within(screen.getByRole("list")).getAllByRole("heading", { level: 3 });
    expect(steps.map((step) => step.textContent)).toEqual([
      "Passo 1: Busque",
      "Passo 2: Escolha um edital",
      "Passo 3: Acompanhe os prazos",
    ]);
  });
});

describe("Faq", () => {
  it("answers five questions and links to the contact page", () => {
    const { container } = render(<Faq />);
    expect(container.querySelectorAll("details")).toHaveLength(5);
    expect(screen.getByText("Por que só São Paulo?")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Falar com a gente" })).toHaveAttribute(
      "href",
      "/contato/"
    );
  });
});

describe("EndCta", () => {
  it("sends the visitor back to the search field", async () => {
    render(
      <>
        <input id="busca" aria-label="campo" />
        <EndCta appUrl={null} />
      </>
    );
    const primary = screen.getByRole("link", { name: "Buscar editais" });
    expect(primary).toHaveAttribute("href", "#busca");
    await userEvent.setup().click(primary);
    expect(screen.getByLabelText("campo")).toHaveFocus();
    expect(screen.getByRole("button", { name: "Receber acesso" })).toBeInTheDocument();
  });

  it("offers account creation when the panel is reachable", () => {
    render(<EndCta appUrl="https://app.qore.com.br" />);
    expect(screen.getByRole("link", { name: "Criar conta" })).toHaveAttribute(
      "href",
      "https://app.qore.com.br/signup"
    );
  });
});
