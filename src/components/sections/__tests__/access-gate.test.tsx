import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AccessGate } from "../access-gate";
import { GateButton } from "../gate-button";

const tender = {
  id: "45749819000194-1-000047/2026",
  object: "Aquisição de uniforme escolar",
  agency: "Município de Campinas",
};

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  window.sessionStorage.clear();
});

describe("GateButton in state B", () => {
  it("opens the gate on demand with the e-mail field focused", async () => {
    const user = userEvent.setup();
    render(<GateButton label="Receber acesso" appUrl={null} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Receber acesso" }));
    const dialog = await screen.findByRole("dialog", { name: "Receba o acesso com este edital" });
    expect(dialog).toHaveTextContent("Estamos liberando acessos por ordem de chegada.");
    expect(dialog).not.toHaveTextContent("Edital:");
    await waitFor(() => expect(screen.getByLabelText("E-mail")).toHaveFocus());
    await user.click(screen.getByRole("button", { name: "Fechar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});

describe("AccessGate state B", () => {
  it("validates, posts the acesso form with the tender and confirms in place", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 200 }));
    const user = userEvent.setup();
    render(<AccessGate open onOpenChange={vi.fn()} appUrl={null} tender={tender} />);
    expect(screen.getByText("Edital: Aquisição de uniforme escolar")).toBeInTheDocument();
    const submit = screen.getByRole("button", { name: "Quero acesso e este edital" });
    await user.click(submit);
    expect(screen.getByText("Informe seu e-mail.")).toBeInTheDocument();
    const field = screen.getByLabelText("E-mail");
    expect(field).toHaveFocus();
    await user.type(field, "ana@empresa");
    await user.click(submit);
    expect(
      screen.getByText("Esse e-mail não parece certo. Confira e tente de novo.")
    ).toBeInTheDocument();
    await user.clear(field);
    await user.type(field, "ana@empresa.com.br");
    await user.click(submit);
    const title = await screen.findByRole("heading", { name: "Pronto, guardamos este edital" });
    await waitFor(() => expect(title).toHaveFocus());
    expect(
      screen.getByText("Avisamos em ana@empresa.com.br quando seu acesso for liberado.")
    ).toBeInTheDocument();
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("/");
    const body = new URLSearchParams(String((init as RequestInit).body));
    expect(body.get("form-name")).toBe("acesso");
    expect(body.get("email")).toBe("ana@empresa.com.br");
    expect(body.get("tender_id")).toBe(tender.id);
    expect(body.get("tender_object")).toBe(tender.object);
    expect(window.sessionStorage.getItem("qore:gate-email")).toBeNull();
    expect(screen.getByRole("link", { name: "Voltar para a busca" })).toHaveAttribute("href", "/");
  });

  it("keeps the e-mail and explains a failed or offline send", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
    const user = userEvent.setup();
    render(<AccessGate open onOpenChange={vi.fn()} appUrl={null} tender={tender} />);
    await user.type(screen.getByLabelText("E-mail"), "ana@empresa.com.br");
    await user.click(screen.getByRole("button", { name: "Quero acesso e este edital" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não conseguimos enviar agora. Tente de novo em instantes."
    );
    expect(screen.getByLabelText("E-mail")).toHaveValue("ana@empresa.com.br");
    expect(window.sessionStorage.getItem("qore:gate-email")).toContain("ana@empresa.com.br");
    const onLine = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    await user.click(screen.getByRole("button", { name: "Quero acesso e este edital" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Você está sem conexão. Confira a internet e tente de novo."
    );
    onLine.mockRestore();
  });

  it("prefills the e-mail typed earlier in this tab", () => {
    window.sessionStorage.setItem("qore:gate-email", JSON.stringify("bia@empresa.com.br"));
    render(<AccessGate open onOpenChange={vi.fn()} appUrl={null} />);
    expect(screen.getByLabelText("E-mail")).toHaveValue("bia@empresa.com.br");
  });
});

describe("AccessGate state A", () => {
  it("hands the e-mail and the tender to the panel signup", async () => {
    const navigate = vi.fn();
    const user = userEvent.setup();
    render(
      <AccessGate
        open
        onOpenChange={vi.fn()}
        appUrl="https://app.qore.com.br"
        tender={tender}
        navigate={navigate}
      />
    );
    expect(
      screen.getByRole("dialog", { name: "Crie sua conta para acompanhar" })
    ).toHaveTextContent("Na próxima tela você define a senha e volta direto para este edital.");
    expect(screen.getByRole("link", { name: "Já tenho conta" })).toHaveAttribute(
      "href",
      "https://app.qore.com.br/signin?next=%2Ftenders%2Fdetail%3Fid%3D45749819000194-1-000047%252F2026"
    );
    await user.type(screen.getByLabelText("E-mail"), "ana@empresa.com.br");
    await user.click(screen.getByRole("button", { name: "Criar conta e acompanhar" }));
    expect(navigate).toHaveBeenCalledWith(
      "https://app.qore.com.br/signup?next=%2Ftenders%2Fdetail%3Fid%3D45749819000194-1-000047%252F2026#email=ana%40empresa.com.br"
    );
    expect(screen.getByRole("button", { name: "Abrindo a Qore…" })).toHaveAttribute(
      "aria-disabled",
      "true"
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("AccessGate with a CNPJ", () => {
  const company = { value: "11222333000181", name: "ACME UNIFORMES" };

  it("hands the e-mail and the CNPJ to the panel signup without next", async () => {
    const navigate = vi.fn();
    const user = userEvent.setup();
    render(
      <AccessGate
        open
        onOpenChange={vi.fn()}
        appUrl="https://app.qore.com.br"
        cnpj={company}
        navigate={navigate}
      />
    );
    const dialog = screen.getByRole("dialog", { name: "Crie sua conta para ver a lista completa" });
    expect(dialog).toHaveTextContent("Empresa: ACME UNIFORMES");
    expect(dialog).toHaveTextContent("Seu CNPJ vai junto para a sua conta ficar pronta.");
    expect(dialog).not.toHaveTextContent("Edital:");
    expect(screen.getByRole("link", { name: "Já tenho conta" })).toHaveAttribute(
      "href",
      "https://app.qore.com.br/signin"
    );
    await user.type(screen.getByLabelText("E-mail"), "ana@empresa.com.br");
    await user.click(screen.getByRole("button", { name: "Criar conta e ver a lista" }));
    expect(navigate).toHaveBeenCalledWith(
      "https://app.qore.com.br/signup#email=ana%40empresa.com.br&cnpj=11222333000181"
    );
  });

  it("posts the CNPJ with the acesso form in state B", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 200 }));
    const user = userEvent.setup();
    render(<AccessGate open onOpenChange={vi.fn()} appUrl={null} cnpj={company} />);
    expect(
      screen.getByRole("dialog", { name: "Receba o acesso com a lista da sua empresa" })
    ).toHaveTextContent("Deixe seu e-mail e guardamos o CNPJ para você.");
    await user.type(screen.getByLabelText("E-mail"), "ana@empresa.com.br");
    await user.click(screen.getByRole("button", { name: "Quero acesso e a lista" }));
    expect(
      await screen.findByRole("heading", { name: "Pronto, guardamos o seu CNPJ" })
    ).toBeInTheDocument();
    const [, init] = fetchMock.mock.calls[0] ?? [];
    const body = new URLSearchParams(String((init as RequestInit).body));
    expect(body.get("cnpj")).toBe("11222333000181");
    expect(body.get("tender_id")).toBe("");
  });
});
