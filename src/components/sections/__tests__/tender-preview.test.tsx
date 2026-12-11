import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { IntersectionObserverMock } from "@/test-utils/browser-mocks";
import { TenderPreview } from "../tender-preview";

const TENDER_ID = "45749819000194-1-000047/2026";

const consulta = (overrides: Record<string, unknown> = {}) => ({
  objetoCompra: "Aquisição de uniforme escolar",
  orgaoEntidade: { razaoSocial: "Município de Campinas" },
  unidadeOrgao: { municipioNome: "Campinas" },
  modalidadeNome: "Pregão - Eletrônico",
  valorTotalEstimado: 1_234_567,
  dataEncerramentoProposta: "2099-01-10T10:00:00",
  ...overrides,
});

const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  window.sessionStorage.clear();
  window.history.replaceState(null, "", `/edital/?id=${encodeURIComponent(TENDER_ID)}`);
});

describe("TenderPreview", () => {
  it("normalizes an all-caps title and keeps the original one available", async () => {
    fetchMock.mockReturnValue(json(consulta({ objetoCompra: "AQUISIÇÃO DE PNEUS PARA ME/EPP" })));
    render(<TenderPreview appUrl={null} />);
    expect(
      await screen.findByRole("heading", { level: 1, name: "Aquisição de pneus para ME/EPP" })
    ).toBeInTheDocument();
    expect(screen.getByText("Ver título completo")).toBeInTheDocument();
    expect(screen.getByText("AQUISIÇÃO DE PNEUS PARA ME/EPP")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Trilha" })).toHaveTextContent(
      "Editais/Campinas"
    );
    expect(screen.getByText(TENDER_ID)).toBeInTheDocument();
  });

  it("previews the locked Qore summary with generic blocks only", async () => {
    fetchMock.mockReturnValue(json(consulta()));
    render(<TenderPreview appUrl={null} />);
    const summary = await screen.findByRole("heading", { level: 2, name: "Resumo da Qore" });
    const section = summary.closest("section");
    expect(section).not.toBeNull();
    for (const block of ["Objeto", "Habilitação", "Riscos", "Prazos"]) {
      expect(section).toHaveTextContent(block);
    }
    expect(section).not.toHaveTextContent("uniforme");
  });

  it("shows the public data of the tender and offers to follow it", async () => {
    fetchMock.mockReturnValue(json(consulta()));
    render(<TenderPreview appUrl={null} />);
    const title = await screen.findByRole("heading", {
      level: 1,
      name: "Aquisição de uniforme escolar",
    });
    await waitFor(() => expect(title).toHaveFocus());
    expect(document.title).toBe("Aquisição de uniforme escolar | Qore");
    expect(screen.getByText("Município de Campinas")).toBeInTheDocument();
    expect(screen.getAllByText("Pregão - Eletrônico")).toHaveLength(2);
    expect(screen.getByText("R$ 1,2 mi")).toBeInTheDocument();
    expect(screen.getAllByText(/Propostas até 10\/01/)).toHaveLength(2);
    const pncp = screen.getByRole("link", { name: /Ver no PNCP/ });
    expect(pncp).toHaveAttribute("href", "https://pncp.gov.br/app/editais/45749819000194/2026/47");
    expect(pncp).toHaveAttribute("rel", "noopener noreferrer");
    expect(pncp).toHaveTextContent("abre em nova aba");
    expect(screen.getByText("Riscos de habilitação para a sua empresa")).toBeInTheDocument();
    expect(
      screen.getAllByRole("button", { name: "Acompanhar este edital" }).length
    ).toBeGreaterThan(0);
    expect(
      screen.getByText("Deixe seu e-mail e guardamos este edital para você.")
    ).toBeInTheDocument();
    expect(window.sessionStorage.getItem(`qore:tender:${TENDER_ID}`)).toContain("uniforme");
  });

  it("renders a remembered tender at once and uses the state A helper", () => {
    fetchMock.mockReturnValue(new Promise(() => undefined));
    window.sessionStorage.setItem(
      `qore:tender:${TENDER_ID}`,
      JSON.stringify({
        id: TENDER_ID,
        object: "Objeto lembrado",
        agency: "Prefeitura",
        city: "Campinas",
        modality: "Pregão",
        value: null,
        closesAt: "2000-01-01T10:00:00",
        pncpUrl: "https://pncp.gov.br/app/editais/45749819000194/2026/47",
      })
    );
    render(<TenderPreview appUrl="https://app.qore.com.br" />);
    expect(screen.getByRole("heading", { level: 1, name: "Objeto lembrado" })).toBeInTheDocument();
    expect(screen.getByText("Este prazo já passou.")).toBeInTheDocument();
    expect(
      screen.getByText("Leva 1 minuto. Você volta direto para este edital.")
    ).toBeInTheDocument();
  });

  it("says the tender was not found for an invalid id, without the follow action", async () => {
    window.history.replaceState(null, "", "/edital/?id=nada");
    render(<TenderPreview appUrl={null} />);
    const notFound = await screen.findByRole("heading", {
      level: 1,
      name: "Não encontramos este edital.",
    });
    await waitFor(() => expect(notFound).toHaveFocus());
    expect(document.title).toBe("Edital não encontrado | Qore");
    expect(screen.getByRole("link", { name: "Buscar editais" })).toHaveAttribute("href", "/");
    expect(screen.queryByRole("link", { name: /Ver no PNCP/ })).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Acompanhar este edital" })
    ).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("links to PNCP when a valid id is not found", async () => {
    fetchMock.mockReturnValue(json({}, 404));
    render(<TenderPreview appUrl={null} />);
    expect(
      await screen.findByText("Ele pode ter sido encerrado ou removido do PNCP.")
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ver no PNCP/ })).toBeInTheDocument();
  });

  it("offers a retry when PNCP fails", async () => {
    fetchMock.mockReturnValueOnce(json({}, 500)).mockReturnValue(json(consulta()));
    render(<TenderPreview appUrl={null} />);
    await screen.findByRole("heading", { name: "Não conseguimos carregar este edital agora." });
    await userEvent.setup().click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Aquisição de uniforme escolar" })
    ).toBeInTheDocument();
  });

  it("goes back to the last search", async () => {
    fetchMock.mockReturnValue(json(consulta()));
    window.sessionStorage.setItem("qore:last-search", JSON.stringify("/?q=limpeza"));
    render(<TenderPreview appUrl={null} />);
    const back = screen.getByRole("link", { name: "Voltar para a busca" });
    await waitFor(() => expect(back).toHaveAttribute("href", "/?q=limpeza"));
    const historyBack = vi.spyOn(window.history, "back").mockImplementation(() => undefined);
    vi.spyOn(document, "referrer", "get").mockReturnValue(`${window.location.origin}/?q=limpeza`);
    await userEvent.setup().click(back);
    expect(historyBack).toHaveBeenCalled();
  });
});

describe("TenderPreview dates", () => {
  it("shows publication and opening as facts and a timeline marking today", async () => {
    fetchMock.mockReturnValue(
      json(
        consulta({
          dataPublicacaoPncp: "2020-01-02T09:30:00",
          dataAberturaProposta: "2020-01-06T08:00:00",
        })
      )
    );
    render(<TenderPreview appUrl={null} />);
    expect(await screen.findAllByText("Publicação")).toHaveLength(2);
    expect(screen.getByText("Abertura das propostas")).toBeInTheDocument();
    const timeline = screen.getByRole("list", { name: "Linha do tempo do edital" });
    expect(timeline).toHaveTextContent(
      /Publicação.*02\/01\/2020.*Abertura.*06\/01\/2020.*Hoje.*Encerramento.*10\/01\/2099/
    );
  });

  it("hides absent dates and the timeline when only the closing date exists", async () => {
    fetchMock.mockReturnValue(json(consulta()));
    render(<TenderPreview appUrl={null} />);
    await screen.findByRole("heading", { level: 1 });
    expect(screen.queryByText("Publicação")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("list", { name: "Linha do tempo do edital" })
    ).not.toBeInTheDocument();
  });
});

const searchItem = (id: string, city = "Campinas") => ({
  numero_controle_pncp: id,
  description: `Edital ${id}`,
  orgao_nome: "Prefeitura",
  municipio_nome: city,
  data_fim_vigencia: "2099-02-01T10:00:00",
});

const routeFetch = (search: () => Promise<Response>) =>
  fetchMock.mockImplementation((url: string) =>
    url.includes("/api/search/") ? search() : json(consulta())
  );

const revealSimilar = async () => {
  await screen.findByRole("heading", { level: 1 });
  const target = document.querySelector("[data-similar-tenders]");
  expect(target).not.toBeNull();
  if (target) act(() => IntersectionObserverMock.trigger(target, true));
};

describe("TenderPreview similar tenders", () => {
  it("loads up to 3 other open tenders from the same city once in view", async () => {
    routeFetch(() =>
      json({
        total: 5,
        items: [
          searchItem(TENDER_ID),
          searchItem("45749819000194-1-000001/2026"),
          searchItem("45749819000194-1-000002/2026", "Sorocaba"),
          searchItem("45749819000194-1-000003/2026"),
          searchItem("45749819000194-1-000004/2026"),
          searchItem("45749819000194-1-000005/2026"),
        ],
      })
    );
    render(<TenderPreview appUrl={null} />);
    await screen.findByRole("heading", { level: 1 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await revealSimilar();
    const heading = await screen.findByRole("heading", { level: 2, name: "Editais parecidos" });
    const section = heading.closest("section");
    await waitFor(() => expect(section?.querySelectorAll("[data-tender-card]")).toHaveLength(3));
    expect(section).not.toHaveTextContent("000002/2026");
    expect(section?.querySelector(`[data-tender-id="${TENDER_ID}"]`)).toBeNull();
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain("q=Campinas");
  });

  it("hides the section when the search fails or finds nothing else", async () => {
    routeFetch(() => json({ total: 1, items: [searchItem(TENDER_ID)] }));
    render(<TenderPreview appUrl={null} />);
    await revealSimilar();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    await waitFor(() =>
      expect(screen.queryByRole("heading", { name: "Editais parecidos" })).not.toBeInTheDocument()
    );
  });
});
