import { afterEach, describe, expect, it, vi } from "vitest";
import active from "@/components/sections/__tests__/fixtures/brasilapi-active.json";
import inactive from "@/components/sections/__tests__/fixtures/brasilapi-inactive.json";
import mei from "@/components/sections/__tests__/fixtures/brasilapi-mei.json";
import pncpPrimary from "@/components/sections/__tests__/fixtures/pncp-primary.json";
import {
  buildTerms,
  fetchCompany,
  mergeTenders,
  parseCompany,
  searchByCnpjTerms,
} from "../cnpj-preview";
import type { Tender } from "../tender-search";

const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));

const tender = (index: number): Tender => ({
  id: `45749819000194-1-${String(index).padStart(6, "0")}/2026`,
  object: `Objeto ${index}`,
  agency: "",
  city: "",
  modality: "",
  value: null,
  closesAt: null,
  pncpUrl: "https://pncp.gov.br/app/editais",
});

const pncpItem = (index: number) => ({
  description: `Objeto ${index}`,
  numero_controle_pncp: tender(index).id,
});

const pncpPage = (indexes: number[], total = indexes.length) => ({
  items: indexes.map(pncpItem),
  total,
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("parseCompany", () => {
  it("keeps only the whitelisted public fields", () => {
    const company = parseCompany(active);
    expect(company).toEqual({
      cnpj: "11222333000181",
      name: "ACME UNIFORMES",
      activity: "Comércio varejista de artigos do vestuário e acessórios",
      size: "EMPRESA DE PEQUENO PORTE",
      city: "Sao Jose dos Campos",
      uf: "SP",
      status: "ATIVA",
      terms: ["vestuário acessórios", "confecção peças vestuário", "acabamento fios tecidos"],
    });
    const serialized = JSON.stringify(company);
    ["qsa", "logradouro", "cep", "telefone", "email", "capital_social", "MARIA"].forEach((key) =>
      expect(serialized).not.toContain(key)
    );
  });

  it("strips the owner CPF from an MEI name and falls back to razao_social", () => {
    const company = parseCompany(mei);
    expect(company?.name).toBe("JOAO PEREIRA");
    expect(company?.size).toBe("MICRO EMPRESA");
    expect(company?.city).toBe("Campinas");
    expect(company?.terms).toEqual(["limpeza prédios domicílios"]);
  });

  it("omits DEMAIS and maps a non-active status", () => {
    const company = parseCompany(inactive);
    expect(company?.size).toBeNull();
    expect(company?.status).toBe("BAIXADA");
    expect(company?.name).toBe("ACME UNIFORMES LTDA");
  });

  it.each([
    [{ descricao_situacao_cadastral: "SUSPENSA" }, "SUSPENSA"],
    [{ descricao_situacao_cadastral: "EM ANALISE" }, "OTHER"],
    [{ situacao_cadastral: 2 }, "ATIVA"],
    [{ situacao_cadastral: 4 }, "OTHER"],
  ])("reads the status of %j as %s", (status, expected) => {
    expect(parseCompany({ cnpj: "11222333000181", razao_social: "X", ...status })?.status).toBe(
      expected
    );
  });

  it("tolerates missing optional fields and refuses a non-company payload", () => {
    expect(parseCompany({ cnpj: "11222333000181", razao_social: "ACME" })).toEqual({
      cnpj: "11222333000181",
      name: "ACME",
      activity: "",
      size: null,
      city: "",
      uf: "",
      status: "OTHER",
      terms: [],
    });
    expect(parseCompany(null)).toBeNull();
    expect(parseCompany("ok")).toBeNull();
    expect(parseCompany({ cnpj: "11222333000181" })).toBeNull();
  });
});

describe("buildTerms", () => {
  it("turns CNAE descriptions into short PNCP terms", () => {
    expect(buildTerms(["Comércio varejista de artigos do vestuário e acessórios"])).toEqual([
      "vestuário acessórios",
    ]);
  });

  it("skips generic-only descriptions and empty lists", () => {
    expect(
      buildTerms([
        "Outras atividades de serviços prestados principalmente às empresas não especificadas anteriormente",
      ])
    ).toEqual([]);
    expect(buildTerms([])).toEqual([]);
  });

  it("drops terms already covered by a queued term and caps at 3", () => {
    expect(
      buildTerms([
        "Obras de urbanização: ruas, praças e calçadas",
        "Obras de urbanização",
        "Fabricação de móveis",
        "Instalação elétrica",
        "Pintura de edifícios",
      ])
    ).toEqual(["obras urbanização ruas", "fabricação móveis", "instalação elétrica"]);
  });
});

describe("mergeTenders", () => {
  it("dedupes by id, keeps primary-term order and shows at most 5", () => {
    const merged = mergeTenders([
      { tenders: [tender(1), tender(2), tender(3)], total: 3 },
      { tenders: [tender(2), tender(4), tender(5), tender(6)], total: 40 },
    ]);
    expect(merged.tenders.map((item) => item.object)).toEqual([
      "Objeto 1",
      "Objeto 2",
      "Objeto 3",
      "Objeto 4",
      "Objeto 5",
    ]);
    expect(merged.lockedCount).toBe(35);
  });

  it("counts a lower bound from the unique tenders and never goes negative", () => {
    expect(
      mergeTenders([
        { tenders: [tender(1), tender(2), tender(3), tender(4)], total: 2 },
        { tenders: [tender(5), tender(6), tender(7)], total: 3 },
      ]).lockedCount
    ).toBe(2);
    expect(mergeTenders([{ tenders: [tender(1)], total: 0 }]).lockedCount).toBe(0);
  });
});

describe("fetchCompany", () => {
  it("returns the parsed company on 200", async () => {
    const fetcher = vi.fn().mockReturnValue(json(active));
    const result = await fetchCompany("11222333000181", { fetcher });
    expect(fetcher).toHaveBeenCalledWith(
      "https://brasilapi.com.br/api/cnpj/v1/11222333000181",
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
    expect(result).toEqual({ status: "found", company: parseCompany(active) });
  });

  it.each([400, 404])("reports %i as not found", async (status) => {
    const fetcher = vi.fn().mockReturnValue(json({ message: "CNPJ inválido no servidor" }, status));
    expect(await fetchCompany("11222333000181", { fetcher })).toEqual({ status: "not-found" });
  });

  it.each([429, 500])("reports %i as unavailable without the server body", async (status) => {
    const fetcher = vi.fn().mockReturnValue(json({ message: "rate limit" }, status));
    const result = await fetchCompany("11222333000181", { fetcher });
    expect(result).toEqual({ status: "error", reason: "unavailable" });
  });

  it("reports a network failure or an unreadable body as unavailable", async () => {
    const failing = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
    expect(await fetchCompany("11222333000181", { fetcher: failing })).toEqual({
      status: "error",
      reason: "unavailable",
    });
    const garbage = vi.fn().mockReturnValue(json([1, 2]));
    expect(await fetchCompany("11222333000181", { fetcher: garbage })).toEqual({
      status: "error",
      reason: "unavailable",
    });
  });

  it("gives up after 8 seconds", async () => {
    vi.useFakeTimers();
    const fetcher = vi.fn(
      (_url: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) =>
          init?.signal?.addEventListener("abort", () =>
            reject(new DOMException("aborted", "AbortError"))
          )
        )
    );
    const pending = fetchCompany("11222333000181", { fetcher });
    await vi.advanceTimersByTimeAsync(7_999);
    expect(fetcher.mock.calls[0]?.[1]?.signal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(await pending).toEqual({ status: "error", reason: "unavailable" });
  });

  it("reports offline without calling the API", async () => {
    vi.stubGlobal("navigator", { onLine: false });
    const fetcher = vi.fn();
    expect(await fetchCompany("11222333000181", { fetcher })).toEqual({
      status: "error",
      reason: "offline",
    });
    expect(fetcher).not.toHaveBeenCalled();
  });
});

describe("searchByCnpjTerms", () => {
  const terms = ["vestuário acessórios", "confecção peças vestuário", "acabamento fios tecidos"];

  it("stops after the first call when it already has 5 tenders", async () => {
    const fetcher = vi.fn().mockReturnValue(json(pncpPrimary));
    const result = await searchByCnpjTerms(terms, { fetcher });
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(String(fetcher.mock.calls[0]?.[0])).toContain("q=vestu%C3%A1rio+acess%C3%B3rios");
    expect(result).toMatchObject({ status: "success", lockedCount: 32 });
    expect(result.status === "success" && result.tenders).toHaveLength(5);
  });

  it("calls the next terms 1 second apart until it has 5", async () => {
    vi.useFakeTimers();
    const fetcher = vi
      .fn()
      .mockReturnValueOnce(json(pncpPage([1, 2])))
      .mockReturnValueOnce(json(pncpPage([2, 3])))
      .mockReturnValueOnce(json(pncpPage([4, 5, 6], 9)));
    const pending = searchByCnpjTerms(terms, { fetcher });
    await vi.advanceTimersByTimeAsync(999);
    expect(fetcher).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(fetcher).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1_000);
    expect(fetcher).toHaveBeenCalledTimes(3);
    const result = await pending;
    expect(result.status === "success" && result.tenders.map((item) => item.object)).toEqual([
      "Objeto 1",
      "Objeto 2",
      "Objeto 3",
      "Objeto 4",
      "Objeto 5",
    ]);
    expect(result).toMatchObject({ lockedCount: 4 });
  });

  it("succeeds silently when some terms fail", async () => {
    vi.useFakeTimers();
    const fetcher = vi
      .fn()
      .mockReturnValueOnce(json({}, 500))
      .mockReturnValueOnce(json(pncpPage([1])))
      .mockReturnValueOnce(json({}, 500));
    const pending = searchByCnpjTerms(terms, { fetcher });
    await vi.runAllTimersAsync();
    expect(await pending).toMatchObject({ status: "success", lockedCount: 0 });
  });

  it("fails when every term fails", async () => {
    vi.useFakeTimers();
    const fetcher = vi.fn().mockReturnValue(json({}, 503));
    const pending = searchByCnpjTerms(terms, { fetcher });
    await vi.runAllTimersAsync();
    expect(await pending).toEqual({ status: "error", reason: "unavailable" });
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it("starts no new term after 12 seconds", async () => {
    vi.useFakeTimers();
    const fetcher = vi.fn(
      () =>
        new Promise<Response>((resolve) =>
          setTimeout(() => resolve(new Response(JSON.stringify(pncpPage([1])))), 7_000)
        )
    );
    const pending = searchByCnpjTerms(terms, { fetcher });
    await vi.runAllTimersAsync();
    await pending;
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("stops calling once the search is aborted", async () => {
    vi.useFakeTimers();
    const controller = new AbortController();
    const fetcher = vi.fn().mockReturnValue(json(pncpPage([1])));
    const pending = searchByCnpjTerms(terms, { fetcher, signal: controller.signal });
    await vi.advanceTimersByTimeAsync(500);
    controller.abort();
    await vi.runAllTimersAsync();
    await pending;
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
