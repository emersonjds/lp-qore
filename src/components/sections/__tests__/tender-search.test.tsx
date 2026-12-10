import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TenderSearch } from "../tender-search";

const makeItem = (index: number) => ({
  title: `Edital ${index}`,
  description: `Objeto ${index}`,
  orgao_nome: `Prefeitura ${index}`,
  municipio_nome: "Campinas",
  modalidade_licitacao_nome: "Pregão - Eletrônico",
  valor_global: 480_000,
  data_fim_vigencia: "2099-01-01T23:59:59",
  numero_controle_pncp: `45749819000194-1-${String(index).padStart(6, "0")}/2026`,
});

const page = (from: number, count: number, total: number) => ({
  items: Array.from({ length: count }, (_, offset) => makeItem(from + offset)),
  total,
});

const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  window.history.replaceState(null, "", "/");
  window.sessionStorage.clear();
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  vi.useRealTimers();
});

const search = async (term: string) => {
  const user = userEvent.setup();
  const field = screen.getByRole("searchbox", { name: "Buscar editais ou CNPJ" });
  await user.clear(field);
  await user.type(field, `${term}{Enter}`);
  return user;
};

describe("TenderSearch", () => {
  it("renders a labelled search form with example chips", () => {
    render(<TenderSearch />);
    const form = screen.getByRole("search");
    expect(within(form).getByRole("searchbox", { name: "Buscar editais ou CNPJ" })).toHaveAttribute(
      "placeholder",
      "O que vende? Ou o CNPJ da empresa"
    );
    expect(screen.getByRole("button", { name: "limpeza" })).toHaveAttribute("type", "button");
    expect(screen.queryByRole("heading", { level: 2 })).not.toBeInTheDocument();
  });

  it("asks for a term before searching", async () => {
    render(<TenderSearch />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Buscar editais" }));
    const field = screen.getByRole("searchbox");
    expect(screen.getByText("Digite o que a sua empresa vende.")).toBeInTheDocument();
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(field).toHaveFocus();
    await user.type(field, "ab{Enter}");
    expect(screen.getByText("Digite pelo menos 3 letras.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("validates a short term on blur and clears the field on Escape", async () => {
    render(<TenderSearch />);
    const user = userEvent.setup();
    const field = screen.getByRole("searchbox");
    await user.type(field, "ab");
    await user.tab();
    expect(screen.getByText("Digite pelo menos 3 letras.")).toBeInTheDocument();
    await user.click(field);
    await user.keyboard("{Escape}");
    expect(field).toHaveValue("");
  });

  it("lists open SP tenders as cards that open the preview, and syncs the URL", async () => {
    fetchMock.mockReturnValue(json(page(1, 2, 2)));
    render(<TenderSearch />);
    await search("limpeza");
    expect(
      await screen.findByRole("heading", { name: "2 editais abertos em SP para “limpeza”" })
    ).toBeInTheDocument();
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain("q=limpeza");
    expect(window.location.search).toBe("?q=limpeza");
    const cards = within(screen.getByRole("list", { name: "Editais encontrados" })).getAllByRole(
      "link"
    );
    expect(cards).toHaveLength(2);
    expect(cards[0]).toHaveAttribute("href", "/edital/?id=45749819000194-1-000001%2F2026");
    expect(cards[0]).toHaveTextContent("Objeto 1");
    expect(cards[0]).toHaveTextContent("Prefeitura 1 · Campinas");
    expect(cards[0]).toHaveTextContent("R$ 480 mil");
    expect(screen.getByRole("status")).toHaveTextContent("2 editais abertos em SP para “limpeza”");
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it("remembers the clicked tender for the preview", async () => {
    fetchMock.mockReturnValue(json(page(1, 1, 1)));
    render(<TenderSearch />);
    await search("limpeza");
    const card = await screen.findByRole("link", { name: /Objeto 1/ });
    card.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(card);
    expect(window.sessionStorage.getItem("qore:tender:45749819000194-1-000001/2026")).toContain(
      "Objeto 1"
    );
  });

  it("loads 10 more up to 30, then asks to refine", async () => {
    fetchMock
      .mockReturnValueOnce(json(page(1, 10, 37)))
      .mockReturnValueOnce(json(page(11, 10, 37)))
      .mockReturnValueOnce(json(page(21, 10, 37)));
    render(<TenderSearch />);
    const user = await search("obras");
    expect(
      await screen.findByRole("heading", {
        name: "Mostrando 10 de 37 editais abertos em SP para “obras”",
      })
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Ver mais 10 editais" }));
    await waitFor(() => expect(screen.getByRole("link", { name: /Objeto 11/ })).toHaveFocus());
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain("pagina=2");
    expect(screen.getByRole("status")).toHaveTextContent(
      "Mais 10 editais carregados. Mostrando 20."
    );
    await user.click(screen.getByRole("button", { name: "Ver mais 10 editais" }));
    expect(await screen.findByText("Refine o termo para ver outros editais.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ver mais 10 editais" })).not.toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: "Refinar busca" })[1]!);
    expect(screen.getByRole("searchbox")).toHaveFocus();
  });

  it("keeps loaded cards when loading more fails", async () => {
    fetchMock
      .mockReturnValueOnce(json(page(1, 10, 37)))
      .mockReturnValueOnce(json({}, 500))
      .mockReturnValueOnce(json(page(11, 10, 37)));
    render(<TenderSearch />);
    const user = await search("obras");
    await user.click(await screen.findByRole("button", { name: "Ver mais 10 editais" }));
    expect(await screen.findByText("Não conseguimos carregar mais editais.")).toBeInTheDocument();
    const results = screen.getByRole("list", { name: "Editais encontrados" });
    expect(within(results).getAllByRole("listitem")).toHaveLength(10);
    await user.click(screen.getByRole("button", { name: "Tentar de novo" }));
    await waitFor(() => expect(within(results).getAllByRole("listitem")).toHaveLength(20));
  });

  it("shows the empty state and clears the search", async () => {
    fetchMock.mockReturnValue(json({ items: [], total: 0 }));
    render(<TenderSearch />);
    const user = await search("xyzxyz");
    expect(
      await screen.findByRole("heading", { name: "Nenhum edital aberto em SP para “xyzxyz”." })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Tente um termo mais geral, como “limpeza” ou “material de escritório”.")
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Limpar busca" }));
    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(screen.getByRole("searchbox")).toHaveFocus();
    expect(window.location.search).toBe("");
    expect(screen.queryByRole("heading", { level: 2 })).not.toBeInTheDocument();
  });

  it("shows a fixed error with retry and the PNCP portal link", async () => {
    fetchMock
      .mockReturnValueOnce(json({ detail: "Internal" }, 500))
      .mockReturnValue(json(page(1, 1, 1)));
    render(<TenderSearch />);
    const user = await search("software");
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Não conseguimos consultar o PNCP agora.");
    expect(alert).not.toHaveTextContent("Internal");
    const portal = within(alert).getByRole("link", { name: /Ver no portal do PNCP/ });
    expect(portal).toHaveAttribute("target", "_blank");
    await user.click(within(alert).getByRole("button", { name: "Tentar de novo" }));
    expect(
      await screen.findByRole("heading", { name: /1 edital aberto em SP/ })
    ).toBeInTheDocument();
  });

  it("tells the visitor when the connection is down and retries when it comes back", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("x")).mockRejectedValueOnce(new TypeError("x"));
    fetchMock.mockReturnValue(json(page(1, 1, 1)));
    render(<TenderSearch />);
    await search("software");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Você está sem conexão. Confira a internet e tente de novo."
    );
    act(() => {
      window.dispatchEvent(new Event("online"));
    });
    expect(await screen.findByRole("heading", { name: /1 edital aberto/ })).toBeInTheDocument();
  });

  it("searches right away when a chip is tapped", async () => {
    fetchMock.mockReturnValue(json(page(1, 1, 1)));
    render(<TenderSearch />);
    await userEvent.setup().click(screen.getByRole("button", { name: "uniforme escolar" }));
    expect(screen.getByRole("searchbox")).toHaveValue("uniforme escolar");
    expect(
      await screen.findByRole("heading", { name: /para “uniforme escolar”/ })
    ).toBeInTheDocument();
  });

  it("runs the search from ?q= on load and follows the browser history", async () => {
    window.history.replaceState(null, "", "/?q=limpeza");
    fetchMock.mockReturnValue(json(page(1, 1, 1)));
    render(<TenderSearch />);
    expect(await screen.findByRole("heading", { name: /para “limpeza”/ })).toBeInTheDocument();
    expect(screen.getByRole("searchbox")).toHaveValue("limpeza");
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
    act(() => {
      window.history.replaceState(null, "", "/");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(screen.queryByRole("heading", { level: 2 })).not.toBeInTheDocument();
    expect(screen.getByRole("searchbox")).toHaveValue("");
  });

  it("restores a cached search without calling PNCP", async () => {
    const scrollTo = vi.fn();
    vi.stubGlobal("scrollTo", scrollTo);
    window.sessionStorage.setItem(
      "qore:search:limpeza",
      JSON.stringify({
        query: "limpeza",
        total: 1,
        scrollY: 420,
        savedAt: Date.now(),
        tenders: [
          {
            id: "45749819000194-1-000001/2026",
            object: "Objeto em cache",
            agency: "Prefeitura",
            city: "Campinas",
            modality: "Pregão",
            value: null,
            closesAt: null,
            pncpUrl: "https://pncp.gov.br/app/editais/45749819000194/2026/1",
          },
        ],
      })
    );
    window.history.replaceState(null, "", "/?q=limpeza");
    render(<TenderSearch />);
    expect(await screen.findByText("Objeto em cache")).toBeInTheDocument();
    expect(screen.getByText("Valor não divulgado")).toBeInTheDocument();
    expect(screen.getByText("Prazo não informado")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(scrollTo).toHaveBeenCalledWith(0, 420);
  });

  it("ignores an invalid ?q= and a stale cache", async () => {
    window.sessionStorage.setItem(
      "qore:search:obras",
      JSON.stringify({ query: "obras", total: 0, scrollY: 0, savedAt: 0, tenders: [] })
    );
    window.history.replaceState(null, "", "/?q=ab");
    const { unmount } = render(<TenderSearch />);
    expect(screen.getByRole("searchbox")).toHaveValue("");
    unmount();
    window.history.replaceState(null, "", "/?q=obras");
    fetchMock.mockReturnValue(json(page(1, 1, 1)));
    render(<TenderSearch />);
    expect(await screen.findByRole("heading", { name: /para “obras”/ })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("warns when PNCP is slow and gives up after 8 seconds", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) => {
          init.signal?.addEventListener("abort", () =>
            reject(new DOMException("aborted", "AbortError"))
          );
        })
    );
    render(<TenderSearch />);
    const field = screen.getByRole("searchbox");
    fireEvent.change(field, { target: { value: "limpeza" } });
    fireEvent.submit(field.closest("form")!);
    expect(screen.getByRole("button", { name: "Buscando…" })).toHaveAttribute(
      "aria-disabled",
      "true"
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1_500);
    });
    expect(
      screen.getAllByText("A consulta ao PNCP está demorando. Continuamos tentando.").length
    ).toBeGreaterThan(0);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(6_500);
    });
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.getByRole("alert")).toHaveTextContent("Não conseguimos consultar o PNCP agora.");
  });
});
