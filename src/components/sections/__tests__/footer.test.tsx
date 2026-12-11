import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TRIAL_FORM_FIELDS } from "@/lib/trial-form";
import { Footer } from "../footer";

const emptyLegal = {
  companyName: "",
  taxId: "",
  city: "",
  state: "",
  contactEmail: "",
  dataProtectionOfficer: "",
};

describe("Footer", () => {
  it("links to contact and privacy without a coverage line", () => {
    render(<Footer year={2026} legal={emptyLegal} />);
    expect(screen.getByRole("contentinfo")).toHaveClass("bg-ink-950");
    expect(screen.getByRole("link", { name: "Fale com nosso time" })).toHaveAttribute(
      "href",
      "/contato/"
    );
    expect(screen.getByRole("link", { name: "Política de Privacidade" })).toHaveAttribute(
      "href",
      "/privacidade/"
    );
    expect(
      screen.getByText("Os editais que combinam com os produtos da sua empresa, em um só lugar.")
    ).toBeInTheDocument();
    expect(screen.queryByText(/São Paulo/)).not.toBeInTheDocument();
    expect(screen.getByText(/© 2026 Qore/)).toBeInTheDocument();
    expect(screen.queryByText(/CNPJ/)).not.toBeInTheDocument();
    expect(screen.queryByText("Falar com a gente")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Carreiras" })).toHaveAttribute("href", "/carreiras/");
    expect(screen.getByRole("link", { name: "Buscar editais" })).toHaveAttribute(
      "href",
      "/#busca-editais"
    );
  });

  it("prints the legal line once the company is set", () => {
    render(
      <Footer
        year={2026}
        legal={{
          ...emptyLegal,
          companyName: "Qore Ltda",
          taxId: "12.345.678/0001-90",
          city: "São Paulo",
          state: "SP",
        }}
      />
    );
    expect(
      screen.getByText("Qore Ltda · CNPJ 12.345.678/0001-90 · São Paulo/SP")
    ).toBeInTheDocument();
  });

  it("ships the hidden acesso form for Netlify to detect at build time", () => {
    const { container } = render(<Footer year={2026} legal={emptyLegal} />);
    const form = container.querySelector('form[name="acesso"]');
    expect(form).toHaveAttribute("data-netlify", "true");
    expect(form).toHaveAttribute("netlify-honeypot", "bot-field");
    expect(form).toHaveAttribute("hidden");
    const fields = [...(form?.querySelectorAll("input") ?? [])].map((input) => input.name);
    expect(fields).toEqual(["email", "tender_id", "tender_object", "cnpj", "consent", "bot-field"]);
  });

  it("ships the hidden licenca-teste twin with the trial form fields", () => {
    const { container } = render(<Footer year={2026} legal={emptyLegal} />);
    const form = container.querySelector('form[name="licenca-teste"]');
    expect(form).toHaveAttribute("data-netlify", "true");
    expect(form).toHaveAttribute("hidden");
    const fields = [...(form?.querySelectorAll("input") ?? [])].map((input) => input.name);
    expect(fields).toEqual([...TRIAL_FORM_FIELDS]);
  });

  it("ships the hidden candidatura twin with the application fields", () => {
    const { container } = render(<Footer year={2026} legal={emptyLegal} />);
    const form = container.querySelector('form[name="candidatura"]');
    expect(form).toHaveAttribute("data-netlify", "true");
    expect(form).toHaveAttribute("hidden");
    const fields = [...(form?.querySelectorAll("input") ?? [])].map((input) => input.name);
    expect(fields).toEqual(["name", "email", "linkedin", "phone", "vaga", "message", "bot-field"]);
  });

  it("states that the qualification decision belongs to the procurement board", () => {
    render(<Footer year={2026} legal={emptyLegal} />);
    expect(
      screen.getByText(
        "A Qore informa riscos e prazos. A decisão de habilitação é da comissão de contratação."
      )
    ).toBeInTheDocument();
  });

  it("shows both official store badges, opening the trial dialog until the links exist", () => {
    render(<Footer year={2026} legal={emptyLegal} />);
    ["Baixe na App Store", "Disponível no Google Play"].forEach((name) =>
      expect(screen.getByRole("button", { name })).toHaveClass("bg-black")
    );
  });
});
