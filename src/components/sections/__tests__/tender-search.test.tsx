import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { lastSearchHref } from "@/lib/search-session";
import { installMatchMediaMock } from "@/test-utils/browser-mocks";
import { TenderSearch } from "../tender-search";
import active from "./fixtures/brasilapi-active.json";
import inactive from "./fixtures/brasilapi-inactive.json";
import mei from "./fixtures/brasilapi-mei.json";
import pncpEmpty from "./fixtures/pncp-empty.json";
import pncpPrimary from "./fixtures/pncp-primary.json";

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
    await user.click(screen.getByRole("button", { name: "Refinar busca" }));
    expect(screen.getByRole("searchbox")).toHaveFocus();
    expect(screen.queryByRole("list", { name: "Editais encontrados" })).not.toBeInTheDocument();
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

describe("TenderSearch results panel", () => {
  const renderInHero = () =>
    render(
      <>
        <TenderSearch />
        <div id="hero-results" data-testid="hero-results" />
      </>
    );

  it("opens the results in the hero panel and focuses its heading", async () => {
    fetchMock.mockReturnValue(json(page(1, 2, 2)));
    renderInHero();
    await search("limpeza");
    const heading = await screen.findByRole("heading", {
      name: "2 editais abertos em SP para “limpeza”",
    });
    const host = screen.getByTestId("hero-results");
    expect(host).toContainElement(heading);
    expect(within(host).getByRole("region", { name: /limpeza/ })).toBeInTheDocument();
    await waitFor(() => expect(heading).toHaveFocus());
  });

  it("closes with the X, keeps the query, forgets the search and offers to reopen", async () => {
    fetchMock.mockReturnValue(json(page(1, 2, 2)));
    renderInHero();
    const user = await search("limpeza");
    await screen.findByRole("heading", { name: /limpeza/ });
    expect(window.sessionStorage.getItem("qore:last-search")).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "Fechar resultados" }));
    expect(screen.getByTestId("hero-results")).toBeEmptyDOMElement();
    const field = screen.getByRole("searchbox");
    expect(field).toHaveFocus();
    expect(field).toHaveValue("limpeza");
    expect(window.sessionStorage.getItem("qore:last-search")).toBeNull();
    expect(lastSearchHref()).toBe("/");
    expect(window.location.search).toBe("");
    await user.click(screen.getByRole("button", { name: "Ver resultados (2)" }));
    expect(
      within(screen.getByTestId("hero-results")).getByRole("heading", { name: /limpeza/ })
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("closes on Escape inside the panel", async () => {
    fetchMock.mockReturnValue(json(page(1, 2, 2)));
    renderInHero();
    const user = await search("limpeza");
    const heading = await screen.findByRole("heading", { name: /limpeza/ });
    await waitFor(() => expect(heading).toHaveFocus());
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("hero-results")).toBeEmptyDOMElement();
    expect(screen.getByRole("searchbox")).toHaveFocus();
    expect(screen.getByRole("searchbox")).toHaveValue("limpeza");
  });

  it("starts over with Nova busca", async () => {
    fetchMock.mockReturnValue(json(page(1, 2, 2)));
    renderInHero();
    const user = await search("limpeza");
    await screen.findByRole("heading", { name: /limpeza/ });
    await user.click(screen.getByRole("button", { name: "Nova busca" }));
    expect(screen.getByTestId("hero-results")).toBeEmptyDOMElement();
    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(screen.getByRole("searchbox")).toHaveFocus();
  });

  it("opens a full-screen dialog on small screens and returns focus on close", async () => {
    installMatchMediaMock(["(width < 64rem)"]);
    fetchMock.mockReturnValue(json(page(1, 2, 2)));
    render(<TenderSearch />);
    const user = await search("limpeza");
    const dialog = await screen.findByRole("dialog", { name: /limpeza/ });
    expect(
      await within(dialog).findByRole("list", { name: "Editais encontrados" })
    ).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(screen.getByRole("searchbox")).toHaveFocus());
    expect(window.sessionStorage.getItem("qore:last-search")).toBeNull();
    expect(screen.getByRole("button", { name: "Ver resultados (2)" })).toBeInTheDocument();
  });
});

describe("TenderSearch by CNPJ", () => {
  const ACME = "11222333000181";
  const MEI = "11444777000161";
  const noTermsCompany = {
    ...mei,
    cnae_fiscal_descricao:
      "Outras atividades de serviços prestados principalmente às empresas não especificadas anteriormente",
  };

  const route = (
    company: () => Promise<Response>,
    pncp: () => Promise<Response> = () => json(pncpPrimary)
  ) =>
    fetchMock.mockImplementation((url: string) =>
      String(url).includes("brasilapi.com.br") ? company() : pncp()
    );
  const callsTo = (host: string) =>
    fetchMock.mock.calls.filter(([url]) => String(url).includes(host)).length;
  const typeQuery = (value: string) => {
    const field = screen.getByRole("searchbox");
    fireEvent.change(field, { target: { value } });
    fireEvent.submit(field.closest("form")!);
  };
  const flush = () =>
    act(async () => {
      await vi.advanceTimersByTimeAsync(1_000);
    });

  it.each([
    ["11.222.333/0001-82", "Esse CNPJ não parece certo. Confira os números."],
    ["123.456.789-09", "Isso parece um CPF. Digite o CNPJ da empresa."],
    ["1122233300018", "O CNPJ tem 14 caracteres. Confira os números."],
  ])("rejects %j before any request", async (value, message) => {
    render(<TenderSearch />);
    await search(value);
    const field = screen.getByRole("searchbox");
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(document.getElementById(field.getAttribute("aria-describedby")!)).toHaveTextContent(
      message
    );
    expect(field).toHaveFocus();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("validates a CNPJ on blur", async () => {
    render(<TenderSearch />);
    const user = userEvent.setup();
    await user.type(screen.getByRole("searchbox"), "11222333000182");
    await user.tab();
    expect(screen.getByText("Esse CNPJ não parece certo. Confira os números.")).toBeInTheDocument();
  });

  it("shows the company, 5 tenders and the locked count, in reading order", async () => {
    route(() => json(active));
    const { container } = render(<TenderSearch />);
    await search("11.222.333/0001-81");
    const region = container.querySelector("#resultados")!;
    const heading = await screen.findByRole("heading", {
      name: "Empresa encontrada: ACME UNIFORMES. 5 editais abertos em SP.",
    });
    expect(region).toHaveAttribute("aria-busy", "false");
    expect(screen.getByRole("searchbox")).toHaveValue("11.222.333/0001-81");
    expect(window.location.search).toBe(`?cnpj=${ACME}`);
    const card = screen.getByRole("region", { name: "Empresa consultada" });
    expect(card).toHaveTextContent("11.222.333/0001-81");
    expect(card).toHaveTextContent("Comércio varejista de artigos do vestuário e acessórios");
    expect(card).toHaveTextContent("Pequena empresa · Sao Jose dos Campos/SP");
    expect(card).toHaveTextContent("Situação cadastral: Ativa");
    const source = screen.getByText(/^Fonte: Receita Federal, via BrasilAPI/);
    const disclaimer = screen.getByText(/^Prévia por CNAE/);
    const list = screen.getByRole("list", { name: "Editais encontrados" });
    expect(within(list).getAllByRole("link")).toHaveLength(5);
    const locked = screen.getByText("Pelo menos 32 outros editais abertos em SP").closest("div")!;
    expect(locked).not.toHaveTextContent("Uniformes escolares lote 6");
    expect(locked.querySelectorAll("[aria-hidden='true']").length).toBeGreaterThanOrEqual(2);
    const order = [heading, card, source, disclaimer, list, locked];
    order
      .slice(1)
      .forEach((element, index) =>
        expect(
          order[index]!.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING
        ).toBeTruthy()
      );
    expect(
      [...container.querySelectorAll("[class]")].some((element) =>
        /(^|\s)(\w+:)?order-/.test(element.getAttribute("class") ?? "")
      )
    ).toBe(false);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Empresa encontrada: ACME UNIFORMES. 5 editais abertos em SP."
    );
    const stored = JSON.stringify({ ...window.sessionStorage });
    expect(stored).toContain(ACME);
    expect(stored).not.toContain("qsa");
    expect(stored).not.toContain("MARIA");
    expect(JSON.stringify({ ...window.localStorage })).not.toContain(ACME);
  });

  it("opens the gate with the company recap", async () => {
    route(() => json(active));
    render(<TenderSearch />);
    const user = await search(ACME);
    await user.click(await screen.findByRole("button", { name: "Quero acesso e a lista" }));
    expect(await screen.findByRole("dialog")).toHaveTextContent("Empresa: ACME UNIFORMES");
  });

  it("uses the panel wording in state A", async () => {
    route(() => json(active));
    render(<TenderSearch appUrl="https://app.qore.com.br" />);
    await search(ACME);
    expect(
      await screen.findByRole("button", { name: "Criar conta e ver a lista" })
    ).toBeInTheDocument();
  });

  it("strips the owner CPF of an MEI and offers alerts when nothing is open", async () => {
    route(
      () => json(mei),
      () => json(pncpEmpty)
    );
    render(<TenderSearch />);
    await search(MEI);
    expect(
      await screen.findByRole("heading", {
        name: "Nenhum edital aberto em SP combina com a atividade desta empresa agora.",
      })
    ).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Empresa consultada" })).toHaveTextContent(
      "JOAO PEREIRA"
    );
    expect(document.body).not.toHaveTextContent("12345678909");
    expect(
      screen.getByRole("button", { name: "Receber aviso de novos editais" })
    ).toBeInTheDocument();
  });

  it("says when the activity gives no search, and sends the visitor to the field", async () => {
    route(() => json(noTermsCompany));
    render(<TenderSearch />);
    const user = await search(MEI);
    expect(
      await screen.findByText("Não conseguimos montar uma busca com a atividade desta empresa.", {
        ignore: "[role=status]",
      })
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Buscar pelo que a empresa vende" }));
    expect(screen.getByRole("searchbox")).toHaveFocus();
    expect(callsTo("pncp.gov.br")).toBe(0);
  });

  it("shows an inactive company without searching PNCP", async () => {
    route(() => json(inactive));
    render(<TenderSearch />);
    await search(ACME);
    expect(
      await screen.findByText("Este CNPJ não está ativo na Receita Federal.", {
        ignore: "[role=status]",
      })
    ).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Empresa consultada" })).toHaveTextContent(
      "Situação cadastral: Baixada"
    );
    expect(callsTo("pncp.gov.br")).toBe(0);
  });

  it("reports an unknown CNPJ without the server message", async () => {
    route(() => json({ message: "CNPJ 11222333000181 inexistente na base" }, 404));
    render(<TenderSearch />);
    await search(ACME);
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Não encontramos esse CNPJ.");
    expect(document.body).not.toHaveTextContent("inexistente");
    expect(screen.queryByRole("region", { name: "Empresa consultada" })).not.toBeInTheDocument();
  });

  it("retries the CNPJ lookup when BrasilAPI is down", async () => {
    fetchMock
      .mockReturnValueOnce(json({ message: "Too many requests" }, 429))
      .mockReturnValueOnce(json(mei))
      .mockReturnValue(json(pncpPrimary));
    render(<TenderSearch />);
    const user = await search(MEI);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não conseguimos consultar o CNPJ agora."
    );
    expect(document.body).not.toHaveTextContent("Too many requests");
    await user.click(screen.getByRole("button", { name: "Buscar pelo que a empresa vende" }));
    expect(screen.getByRole("searchbox")).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(
      await screen.findByRole("heading", { name: /Empresa encontrada: JOAO PEREIRA/ })
    ).toBeInTheDocument();
    expect(callsTo("brasilapi.com.br")).toBe(2);
  });

  it("keeps the company when PNCP fails and retries only PNCP", async () => {
    let pncpCalls = 0;
    route(
      () => json(mei),
      () => {
        pncpCalls += 1;
        return pncpCalls === 1 ? json({ message: "PNCP fora" }, 500) : json(pncpPrimary);
      }
    );
    render(<TenderSearch />);
    const user = await search(MEI);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não conseguimos buscar os editais agora."
    );
    expect(screen.getByRole("region", { name: "Empresa consultada" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ver no portal do PNCP/ })).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent("PNCP fora");
    await user.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(await screen.findByRole("heading", { name: /Empresa encontrada/ })).toBeInTheDocument();
    expect(callsTo("brasilapi.com.br")).toBe(1);
  });

  it("tells the visitor when offline and retries when the connection returns", async () => {
    const onLine = vi.spyOn(window.navigator, "onLine", "get").mockReturnValue(false);
    route(() => json(mei));
    render(<TenderSearch />);
    await search(MEI);
    expect(await screen.findByRole("alert")).toHaveTextContent("Você está sem conexão.");
    onLine.mockReturnValue(true);
    act(() => {
      window.dispatchEvent(new Event("online"));
    });
    expect(await screen.findByRole("heading", { name: /Empresa encontrada/ })).toBeInTheDocument();
    onLine.mockRestore();
  });

  it("shows partial results silently and announces slow lookups", async () => {
    vi.useFakeTimers();
    let pncpCalls = 0;
    route(
      () => json(active),
      () => {
        pncpCalls += 1;
        return pncpCalls === 2 ? json(page(1, 2, 2)) : json({}, 500);
      }
    );
    render(<TenderSearch />);
    typeQuery(ACME);
    expect(screen.getByRole("status")).toHaveTextContent("Consultando o CNPJ…");
    await flush();
    await flush();
    await flush();
    expect(
      screen.getByRole("heading", {
        name: "Empresa encontrada: ACME UNIFORMES. 2 editais abertos em SP.",
      })
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByText(/^Esses são todos os editais/)).toBeInTheDocument();
  });

  it("warns when the CNPJ lookup is slow", async () => {
    vi.useFakeTimers();
    route(() => new Promise<Response>(() => undefined));
    render(<TenderSearch />);
    typeQuery(ACME);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1_500);
    });
    expect(
      screen.getAllByText("A consulta está demorando. Continuamos tentando.").length
    ).toBeGreaterThan(0);
  });

  it("keeps only the latest submit", async () => {
    route(
      () => json(mei),
      () => json(pncpPrimary)
    );
    fetchMock.mockImplementationOnce(
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) =>
          init.signal?.addEventListener("abort", () =>
            reject(new DOMException("aborted", "AbortError"))
          )
        )
    );
    render(<TenderSearch />);
    typeQuery(ACME);
    typeQuery(MEI);
    expect(await screen.findByRole("heading", { name: /JOAO PEREIRA/ })).toBeInTheDocument();
    expect(screen.queryByText(/ACME/)).not.toBeInTheDocument();
  });

  it("follows ?cnpj= on load, over ?q=, and drops it on a keyword search", async () => {
    route(() => json(active));
    window.history.replaceState(null, "", `/?q=limpeza&cnpj=${ACME}`);
    render(<TenderSearch />);
    expect(await screen.findByRole("heading", { name: /ACME UNIFORMES/ })).toBeInTheDocument();
    expect(screen.getByRole("searchbox")).toHaveValue("11.222.333/0001-81");
    expect(callsTo("brasilapi.com.br")).toBe(1);
    fetchMock.mockReturnValue(json(page(1, 1, 1)));
    await search("limpeza");
    expect(await screen.findByRole("heading", { name: /para “limpeza”/ })).toBeInTheDocument();
    expect(window.location.search).toBe("?q=limpeza");
    route(() => json(active));
    act(() => {
      window.history.replaceState(null, "", `/?cnpj=${ACME}`);
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(await screen.findByRole("heading", { name: /ACME UNIFORMES/ })).toBeInTheDocument();
  });

  it("ignores an invalid ?cnpj=", () => {
    window.history.replaceState(null, "", "/?cnpj=11222333000182");
    render(<TenderSearch />);
    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("restores the preview from the session cache when coming back", async () => {
    route(() => json(active));
    const { unmount } = render(<TenderSearch />);
    await search(ACME);
    await userEvent.setup().click((await screen.findAllByRole("link", { name: /Ver edital/ }))[0]!);
    unmount();
    fetchMock.mockClear();
    render(<TenderSearch />);
    expect(await screen.findByRole("heading", { name: /ACME UNIFORMES/ })).toBeInTheDocument();
    expect(screen.getByText("Pelo menos 32 outros editais abertos em SP")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(lastSearchHref()).toBe(`/?cnpj=${ACME}`);
  });
});
