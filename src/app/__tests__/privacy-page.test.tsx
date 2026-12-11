import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PrivacyPage, { metadata } from "../privacidade/page";

describe("PrivacyPage", () => {
  it("refers to the demo form, never to a generic contact form", () => {
    const { container } = render(<PrivacyPage />);
    expect(container.textContent).toContain("formulário de demonstração");
    expect(container.textContent).not.toMatch(/Fale Conosco/i);
    expect(metadata.description).toBe(
      "Como a Qore usa os dados enviados pelo formulário de demonstração."
    );
  });

  it("lists every field the demo form collects, qualification included", () => {
    render(<PrivacyPage />);
    const collected = screen.getAllByRole("list")[0];
    expect(collected).toHaveTextContent("Porte da empresa");
    expect(collected).toHaveTextContent("Licitações por mês");
  });

  it("names the data account creation and job applications collect and what it is for", () => {
    const { container } = render(<PrivacyPage />);
    expect(container.textContent).toContain(
      "Ao criar a conta, recebemos nome, e-mail, CNPJ (se você informar), o plano de interesse e o botão que abriu o cadastro. A senha não sai do seu navegador por este site."
    );
    expect(container.textContent).toContain(
      "Usamos esses dados apenas para liberar e acompanhar a sua licença de teste de 7 dias."
    );
    expect(container.textContent).toContain("perfil do LinkedIn");
  });

  it("names PNCP as the service the tender search queries from the browser", () => {
    const { container } = render(<PrivacyPage />);
    expect(container.textContent).not.toContain("BrasilAPI");
    expect(container.textContent).toContain("PNCP");
  });
});
