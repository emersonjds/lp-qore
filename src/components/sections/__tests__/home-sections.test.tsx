import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EndCta } from "../end-cta";
import { Faq } from "../faq";
import { Hero } from "../hero";
import { HowItWorks } from "../how-it-works";

describe("Hero", () => {
  it("states the promise in the only h1, in three lines that paint without an opacity animation", () => {
    const { container } = render(<Hero appUrl={null} />);
    const title = screen.getByRole("heading", { level: 1 });
    expect(title).toHaveTextContent(
      "O governo compra todo dia. A Qore mostra o que a sua empresa pode vender."
    );
    expect(title.querySelectorAll(":scope > span")).toHaveLength(3);
    expect(title.lastElementChild).toHaveClass("text-gradient-luz");
    expect(
      [title, ...title.querySelectorAll("*")].some((node) => node.classList.contains("opacity-0"))
    ).toBe(false);
    expect(screen.getByRole("search")).toBeInTheDocument();
    expect(container.querySelector("#busca")).not.toBeNull();
    expect(container.querySelector("canvas")).toBeNull();
    expect(
      screen.getByText(
        "Encontre os editais certos para a sua empresa, entenda cada um com a página citada e não perca nenhum prazo."
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Começando por São Paulo: os 645 municípios e os órgãos do estado. Digite o CNPJ para ver os editais da sua empresa."
      )
    ).toBeInTheDocument();
  });

  it("renders search variant A and offers the A/B picker before launch", () => {
    const { container } = render(<Hero appUrl={null} />);
    expect(container.querySelector("section#busca-editais")).toHaveAttribute(
      "data-search-variant",
      "a"
    );
    const picker = screen.getByRole("group", { name: "Versão da busca" });
    expect(within(picker).getByRole("radio", { name: "Versão A" })).toBeChecked();
    expect(within(picker).getByRole("radio", { name: "Versão B" })).not.toBeChecked();
  });

  it("hides the A/B picker once launched", () => {
    vi.stubEnv("QORE_LAUNCH", "true");
    render(<Hero appUrl={null} />);
    expect(screen.queryByRole("group", { name: "Versão da busca" })).not.toBeInTheDocument();
    vi.unstubAllEnvs();
  });

  it("offers the 7-day trial as the secondary call with its two checks", () => {
    render(<Hero appUrl="https://app.qore.com.br" />);
    const trial = screen.getByRole("button", { name: "Testar 7 dias grátis" });
    expect(trial).toHaveAttribute("aria-haspopup", "dialog");
    expect(trial).toHaveAttribute("data-cta", "hero");
    expect(screen.getByText("Sem cartão de crédito")).toBeInTheDocument();
    expect(screen.getByText("Acesso liberado pelo nosso time")).toBeInTheDocument();
    expect(screen.queryByText("Fale com nosso time")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Criar conta" })).not.toBeInTheDocument();
  });

  it("stacks three decorative notifications on large screens and closes with the coverage band", () => {
    const { container } = render(<Hero appUrl={null} />);
    const stack = container.querySelector("[data-hero-notifications]");
    expect(stack).toHaveAttribute("aria-hidden", "true");
    expect(stack).toHaveClass("hidden", "lg:block");
    expect(stack?.querySelectorAll("li")).toHaveLength(3);
    expect(container.querySelector("section#busca-editais section#cobertura")).not.toBeNull();
    expect(container.textContent).not.toMatch(/exemplo|chance/i);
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
      "Passo 1: Digite o CNPJ",
      "Passo 2: Receba o radar",
      "Passo 3: Decida e responda",
    ]);
    expect(
      screen.getByText(
        "A Qore descobre o que a sua empresa vende e monta o radar. Sem formulário: o CNPJ é público."
      )
    ).toBeInTheDocument();
  });

  it("centers the header and draws the connector across on desktop and down on mobile", () => {
    const { container } = render(<HowItWorks />);
    expect(screen.getByRole("heading", { level: 2 }).parentElement).toHaveClass("text-center");
    expect(container.querySelector("[data-step-line] .grow-x")).not.toBeNull();
    expect(container.querySelector("[data-step-line-mobile] .grow-y")).not.toBeNull();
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
  it("answers fifteen questions, price and glossary included, and points to the contact page", () => {
    const { container } = render(<Faq />);
    const items = container.querySelectorAll("details");
    expect(items).toHaveLength(15);
    expect(items[0]).toHaveAttribute("open");
    expect([...items].slice(1).some((item) => item.hasAttribute("open"))).toBe(false);
    expect(screen.getByText("O básico sobre PNCP, edital, cobertura e preço.")).toBeInTheDocument();
    expect(screen.getByText("Onde a Qore funciona hoje?")).toBeInTheDocument();
    expect(screen.getByText("Ficou com dúvida?", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("Quanto custa a Qore?")).toBeInTheDocument();
    expect(screen.getByText("Existe aplicativo para celular?")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Fale com nosso time" })).toHaveAttribute(
      "href",
      "/contato/"
    );
  });

  it("centers the header, the list and the closing line", () => {
    const { container } = render(<Faq />);
    expect(screen.getByRole("heading", { level: 2 }).parentElement).toHaveClass("text-center");
    expect(container.querySelector("details")?.parentElement).toHaveClass("mx-auto", "max-w-3xl");
    expect(screen.getByRole("link", { name: "Fale com nosso time" }).parentElement).toHaveClass(
      "text-center"
    );
  });
});

describe("EndCta", () => {
  it("names the section by its heading and opens the signup dialog from its call", () => {
    const { container } = render(<EndCta />);
    const section = container.querySelector("section#licenca-de-teste");
    expect(section).toHaveAttribute("aria-labelledby", "end-cta-title");
    expect(
      screen.getByRole("heading", { name: "Qual edital está aberto para a sua empresa hoje?" })
    ).toBeInTheDocument();
    expect(screen.getByText("Radar montado a partir do CNPJ")).toBeInTheDocument();
    expect(container.querySelector("form")).toBeNull();
    const cta = screen.getByRole("button", { name: "Criar conta grátis" });
    expect(cta).toHaveAttribute("aria-haspopup", "dialog");
    expect(cta).toHaveAttribute("data-cta", "end");
    expect(screen.getByText("7 dias grátis")).toBeInTheDocument();
    expect(screen.getByText("Sem cartão de crédito")).toBeInTheDocument();
    expect(section).toHaveClass("bg-mesh-dark");
    expect(section?.querySelector("h2 .words-reveal")).not.toBeNull();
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
    expect(search).toHaveClass("hidden", "md:inline-flex");
    await userEvent.setup().click(search);
    expect(screen.getByLabelText("campo")).toHaveFocus();
  });
});
