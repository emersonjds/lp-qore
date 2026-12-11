import { render, screen, waitFor } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TRIAL_DRAFT_KEY } from "@/lib/trial-form";
import { TrialForm } from "../trial-form";

const ERROR_TEXT =
  "Não conseguimos enviar agora. Seus dados continuam aqui. Tente de novo em instantes.";

const fillValidForm = async (user: UserEvent) => {
  await user.type(screen.getByLabelText(/^Nome/), "Maria Souza");
  await user.type(screen.getByLabelText(/E-mail corporativo/), "maria@empresa.com.br");
  await user.type(screen.getByLabelText(/Empresa ou CNPJ/), "Limpeza Souza");
  await user.selectOptions(screen.getByLabelText(/Porte da empresa/), "MEI/ME/EPP");
  await user.selectOptions(screen.getByLabelText(/Licitações por mês/), "6 a 20");
  await user.click(screen.getByRole("checkbox"));
};

afterEach(() => window.sessionStorage.clear());

describe("TrialForm", () => {
  it("renders a POST form named licenca-teste with its hidden context fields", () => {
    const html = renderToString(<TrialForm source="plan" plan="consultoria" />);
    expect(html).toContain('name="licenca-teste"');
    expect(html).toContain('name="form-name" value="licenca-teste"');
    expect(html).toContain('name="plan" value="consultoria"');
    expect(html).toContain('name="source" value="plan"');
    expect(html).toContain('name="bot-field"');
    expect(html).toContain("7 dias grátis, sem cartão de crédito");
  });

  it("validates a field on blur and ties the error to it", async () => {
    const user = userEvent.setup();
    render(<TrialForm source="end" />);
    const email = screen.getByLabelText(/E-mail corporativo/);
    await user.type(email, "maria@");
    await user.tab();
    const error = screen.getByText("Digite um e-mail válido.");
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email.getAttribute("aria-describedby")).toContain(error.id);
    expect(screen.queryByText("Para enviar o acesso da licença de teste.")).not.toBeInTheDocument();
    expect(screen.getByText("Para preparar o radar da sua empresa.").id).not.toBe("");
  });

  it("focuses the first invalid field and summarises on an empty submit", async () => {
    const user = userEvent.setup();
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    render(<TrialForm source="end" />);
    await user.click(screen.getByRole("button", { name: "Testar 7 dias grátis" }));
    expect(screen.getByLabelText(/^Nome/)).toHaveFocus();
    expect(screen.getByText("Revise os campos destacados.")).toBeInTheDocument();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("masks a pasted phone number", async () => {
    const user = userEvent.setup();
    render(<TrialForm source="end" />);
    const phone = screen.getByLabelText(/Telefone ou WhatsApp/);
    await user.click(phone);
    await user.paste("11987654321");
    expect(phone).toHaveValue("(11) 98765-4321");
  });

  it("posts the lead with plan and source, then focuses the success heading", async () => {
    const user = userEvent.setup();
    const fetcher = vi.fn().mockResolvedValue(new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", fetcher);
    render(<TrialForm source="plan" plan="essencial" />);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: "Testar 7 dias grátis" }));
    const heading = await screen.findByRole("heading", { name: "Pedido recebido." });
    await waitFor(() => expect(heading).toHaveFocus());
    expect(heading.closest('[role="status"]')).not.toBeNull();
    const body = new URLSearchParams(String(fetcher.mock.calls[0]?.[1]?.body));
    expect(body.get("form-name")).toBe("licenca-teste");
    expect(body.get("plan")).toBe("essencial");
    expect(body.get("source")).toBe("plan");
    expect(body.get("consent")).toBe("sim");
    expect(window.sessionStorage.getItem(TRIAL_DRAFT_KEY)).toBeNull();
    expect(screen.getByRole("link", { name: "Voltar para a busca" })).toHaveAttribute("href", "/");
  });

  it("succeeds silently without a request when the honeypot is filled", async () => {
    const user = userEvent.setup();
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const { container } = render(<TrialForm source="end" />);
    await fillValidForm(user);
    const honeypot = container.querySelector<HTMLInputElement>('input[name="bot-field"]');
    if (honeypot) honeypot.value = "spam";
    await user.click(screen.getByRole("button", { name: "Testar 7 dias grátis" }));
    expect(await screen.findByRole("heading", { name: "Pedido recebido." })).toBeInTheDocument();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it.each([
    ["a server error", () => Promise.resolve(new Response("stack trace", { status: 500 }))],
    ["a network error", () => Promise.reject(new TypeError("Failed to fetch"))],
  ])("keeps the values and shows the fixed text on %s", async (_case, respond) => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", vi.fn(respond));
    render(<TrialForm source="end" />);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: "Testar 7 dias grátis" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(ERROR_TEXT);
    expect(screen.queryByText("stack trace")).not.toBeInTheDocument();
    expect(screen.getByLabelText(/^Nome/)).toHaveValue("Maria Souza");
    expect(screen.getByRole("button", { name: "Testar 7 dias grátis" })).toBeEnabled();
  });

  it("blocks a second submit while the first is in flight", async () => {
    const user = userEvent.setup();
    const fetcher = vi.fn(() => new Promise<Response>(() => undefined));
    vi.stubGlobal("fetch", fetcher);
    render(<TrialForm source="end" />);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: "Testar 7 dias grátis" }));
    const busy = screen.getByRole("button", { name: "Enviando…" });
    expect(busy).toBeDisabled();
    expect(busy).toHaveAttribute("aria-busy", "true");
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("closes from the success panel when hosted in the dialog", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 200 })));
    const onClose = vi.fn();
    render(<TrialForm source="header" onClose={onClose} />);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: "Testar 7 dias grátis" }));
    await user.click(await screen.findByRole("button", { name: "Fechar" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
