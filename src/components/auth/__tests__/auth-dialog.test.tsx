import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthDialog } from "../auth-dialog";

const company = { name: "Uniformes Campinas Ltda", cnpj: "11222333000181" };
const strongPassword = "Licita#2026x";

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
});

const fillSignup = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText("Nome"), "Ana Souza");
  await user.type(screen.getByLabelText("E-mail"), "ana@empresa.com.br");
  await user.type(screen.getByLabelText("Senha"), strongPassword);
  await user.type(screen.getByLabelText("Repetir senha"), strongPassword);
};

describe("AuthDialog", () => {
  it("opens on the tab the intent asks for", () => {
    const { unmount } = render(<AuthDialog open onOpenChange={vi.fn()} intent="signin" />);
    expect(screen.getByRole("tab", { name: "Entrar" })).toHaveAttribute("aria-selected", "true");
    unmount();
    render(<AuthDialog open onOpenChange={vi.fn()} intent="signup" />);
    expect(screen.getByRole("tab", { name: "Criar conta" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
  });

  it("shows the company with the masked CNPJ and prefills the CNPJ field", () => {
    render(<AuthDialog open onOpenChange={vi.fn()} intent="signup" context={{ company }} />);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("Uniformes Campinas Ltda");
    expect(dialog).toHaveTextContent("11.222.333/0001-81");
    expect(screen.getByLabelText("CNPJ")).toHaveValue("11.222.333/0001-81");
  });

  it("shows the tender title or the plan as context", () => {
    const { unmount } = render(
      <AuthDialog
        open
        onOpenChange={vi.fn()}
        intent="signup"
        context={{ tenderTitle: "Aquisição de uniforme escolar" }}
      />
    );
    expect(screen.getByRole("dialog")).toHaveTextContent("Aquisição de uniforme escolar");
    unmount();
    render(<AuthDialog open onOpenChange={vi.fn()} intent="signup" context={{ plan: "Pro" }} />);
    expect(screen.getByRole("dialog")).toHaveTextContent("Pro");
  });

  it("ticks the password rules live and grades the strength", async () => {
    const user = userEvent.setup();
    render(<AuthDialog open onOpenChange={vi.fn()} intent="signup" />);
    const lengthRule = screen.getByText("8 caracteres ou mais").closest("li");
    expect(lengthRule).toHaveAttribute("data-met", "false");
    await user.type(screen.getByLabelText("Senha"), strongPassword);
    expect(lengthRule).toHaveAttribute("data-met", "true");
    expect(screen.getByText("Forte")).toBeInTheDocument();
  });

  it("flags mismatched passwords", async () => {
    const user = userEvent.setup();
    render(<AuthDialog open onOpenChange={vi.fn()} intent="signup" />);
    await user.type(screen.getByLabelText("Senha"), strongPassword);
    await user.type(screen.getByLabelText("Repetir senha"), "Outra#2026x");
    expect(screen.getByText("As senhas não são iguais.")).toBeInTheDocument();
  });

  it("focuses the first invalid field and announces the error on submit", async () => {
    const user = userEvent.setup();
    render(<AuthDialog open onOpenChange={vi.fn()} intent="signup" />);
    await user.type(screen.getByLabelText("E-mail"), "ana@empresa.com.br");
    await user.click(screen.getByRole("button", { name: "Criar conta grátis" }));
    expect(screen.getByLabelText("Nome")).toHaveFocus();
    expect(screen.getByRole("alert")).toHaveTextContent("Digite seu nome.");
  });

  it("disables the button while loading, posts the lead without the password and shows success", async () => {
    const user = userEvent.setup();
    render(
      <AuthDialog
        open
        onOpenChange={vi.fn()}
        intent="signup"
        context={{ company, plan: "pro" }}
        appUrl={null}
      />
    );
    await fillSignup(user);
    await user.click(screen.getByRole("button", { name: "Criar conta grátis" }));
    const loading = screen.getByRole("button", { name: "Criando conta…" });
    expect(loading).toBeDisabled();
    await screen.findByRole("heading", { name: "Conta criada" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = String(fetchMock.mock.calls[0][1].body);
    const fields = new URLSearchParams(body);
    expect(fields.get("form-name")).toBe("acesso");
    expect(fields.get("nome")).toBe("Ana Souza");
    expect(fields.get("email")).toBe("ana@empresa.com.br");
    expect(fields.get("cnpj")).toBe("11222333000181");
    expect(fields.get("plano")).toBe("pro");
    expect(fields.get("origem")).toBe("cnpj");
    expect(body).not.toContain(encodeURIComponent(strongPassword));
    expect(body).not.toContain("senha");
  });

  it("navigates to onboarding with the CNPJ and plan when the app URL is set", async () => {
    const user = userEvent.setup();
    const navigate = vi.fn();
    render(
      <AuthDialog
        open
        onOpenChange={vi.fn()}
        intent="signup"
        context={{ company, plan: "pro" }}
        appUrl="https://app.qore.com.br"
        navigate={navigate}
      />
    );
    await fillSignup(user);
    await user.click(screen.getByRole("button", { name: "Criar conta grátis" }));
    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith(
        "https://app.qore.com.br/onboarding?cnpj=11222333000181&plan=pro"
      )
    );
  });

  it("navigates to the app root on sign in", async () => {
    const user = userEvent.setup();
    const navigate = vi.fn();
    render(
      <AuthDialog
        open
        onOpenChange={vi.fn()}
        intent="signin"
        appUrl="https://app.qore.com.br"
        navigate={navigate}
      />
    );
    await user.type(screen.getByLabelText("E-mail ou CNPJ"), "11222333000181");
    expect(screen.getByLabelText("E-mail ou CNPJ")).toHaveValue("11.222.333/0001-81");
    await user.type(screen.getByLabelText("Senha"), "qualquer");
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("https://app.qore.com.br/"));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers the forgot-password request with the same message for any input", async () => {
    const user = userEvent.setup();
    render(<AuthDialog open onOpenChange={vi.fn()} intent="signin" />);
    await user.click(screen.getByRole("button", { name: "Esqueci minha senha" }));
    await user.type(screen.getByLabelText("E-mail ou CNPJ"), "ninguem@nada.com");
    await user.click(screen.getByRole("button", { name: "Enviar link" }));
    expect(
      screen.getByText("Se existir uma conta, enviamos um link para redefinir a senha.")
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("closes on Escape while loading without finishing", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const navigate = vi.fn();
    render(
      <AuthDialog
        open
        onOpenChange={onOpenChange}
        intent="signin"
        appUrl="https://app.qore.com.br"
        navigate={navigate}
      />
    );
    await user.type(screen.getByLabelText("E-mail ou CNPJ"), "ana@empresa.com.br");
    await user.type(screen.getByLabelText("Senha"), "qualquer");
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
    await new Promise((resolve) => setTimeout(resolve, 700));
    expect(navigate).not.toHaveBeenCalled();
  });

  it("carries the e-mail to the sign-in tab and clears the password", async () => {
    const user = userEvent.setup();
    render(<AuthDialog open onOpenChange={vi.fn()} intent="signup" />);
    await user.type(screen.getByLabelText("E-mail"), "ana@empresa.com.br");
    await user.type(screen.getByLabelText("Senha"), strongPassword);
    await user.click(screen.getByRole("tab", { name: "Entrar" }));
    expect(screen.getByLabelText("E-mail ou CNPJ")).toHaveValue("ana@empresa.com.br");
    expect(screen.getByLabelText("Senha")).toHaveValue("");
  });
});
