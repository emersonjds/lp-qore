import { describe, expect, it, vi } from "vitest";
import {
  buildPncpUrl,
  buildSearchUrl,
  describeDeadline,
  fetchTender,
  formatTenderValue,
  parseTenderId,
  searchTenders,
} from "../tender-search";

const searchItem = {
  title: "Edital nº 12/2026",
  description: "Aquisição de uniforme escolar para a rede municipal",
  orgao_nome: "Prefeitura de Campinas",
  municipio_nome: "Campinas",
  uf: "SP",
  modalidade_licitacao_nome: "Pregão - Eletrônico",
  valor_global: 1_234_567,
  data_fim_vigencia: "2026-12-18T23:59:59",
  item_url: "/compras/45749819000194/2026/47",
  numero_controle_pncp: "45749819000194-1-000047/2026",
};

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("buildSearchUrl", () => {
  it("asks PNCP for open SP tender notices, newest first, 10 per page", () => {
    const url = new URL(buildSearchUrl("uniforme escolar", 2));
    expect(url.origin + url.pathname).toBe("https://pncp.gov.br/api/search/");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      q: "uniforme escolar",
      tipos_documento: "edital",
      ordenacao: "-data",
      pagina: "2",
      tam_pagina: "10",
      status: "recebendo_proposta",
      ufs: "SP",
    });
  });
});

describe("parseTenderId", () => {
  it("splits a PNCP control number into agency, year and sequence", () => {
    expect(parseTenderId("45749819000194-1-000047/2026")).toEqual({
      cnpj: "45749819000194",
      year: "2026",
      sequence: "47",
    });
  });

  it.each(["", "abc", "4574981900019-1-000047/2026", "45749819000194-1-000047"])(
    "rejects %j",
    (id) => {
      expect(parseTenderId(id)).toBeNull();
    }
  );

  it("builds the public PNCP page of the tender", () => {
    expect(buildPncpUrl("45749819000194-1-000047/2026")).toBe(
      "https://pncp.gov.br/app/editais/45749819000194/2026/47"
    );
    expect(buildPncpUrl("bad")).toBeNull();
  });
});

describe("searchTenders", () => {
  it("maps PNCP items to tenders and keeps the total", async () => {
    const fetcher = vi.fn().mockResolvedValue(jsonResponse({ items: [searchItem], total: 37 }));
    const result = await searchTenders("uniforme", 1, { fetcher });
    expect(fetcher).toHaveBeenCalledWith(buildSearchUrl("uniforme", 1), { signal: undefined });
    expect(result).toEqual({
      status: "success",
      total: 37,
      tenders: [
        {
          id: "45749819000194-1-000047/2026",
          object: "Aquisição de uniforme escolar para a rede municipal",
          agency: "Prefeitura de Campinas",
          city: "Campinas",
          modality: "Pregão - Eletrônico",
          value: 1_234_567,
          closesAt: "2026-12-18T23:59:59",
          pncpUrl: "https://pncp.gov.br/app/editais/45749819000194/2026/47",
        },
      ],
    });
  });

  it("falls back to the title, drops items without id and treats a zero value as unknown", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      jsonResponse({
        items: [
          { ...searchItem, description: "", valor_global: 0, data_fim_vigencia: null },
          { ...searchItem, numero_controle_pncp: "" },
          "garbage",
        ],
      })
    );
    const result = await searchTenders("uniforme", 1, { fetcher });
    expect(result).toMatchObject({
      status: "success",
      total: 1,
      tenders: [{ object: "Edital nº 12/2026", value: null, closesAt: null }],
    });
  });

  it("reports PNCP failures without leaking the server text", async () => {
    const failing = vi.fn().mockResolvedValue(jsonResponse({ message: "boom" }, 500));
    await expect(searchTenders("uniforme", 1, { fetcher: failing })).resolves.toEqual({
      status: "error",
      reason: "unavailable",
    });
    const malformed = vi.fn().mockResolvedValue(jsonResponse({ nope: true }));
    await expect(searchTenders("uniforme", 1, { fetcher: malformed })).resolves.toEqual({
      status: "error",
      reason: "unavailable",
    });
    const aborted = vi.fn().mockRejectedValue(new DOMException("aborted", "AbortError"));
    await expect(searchTenders("uniforme", 1, { fetcher: aborted })).resolves.toEqual({
      status: "error",
      reason: "unavailable",
    });
  });

  it("retries a network error once, then reports offline", async () => {
    const recovering = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    await expect(searchTenders("uniforme", 1, { fetcher: recovering })).resolves.toEqual({
      status: "success",
      tenders: [],
      total: 0,
    });
    const down = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(searchTenders("uniforme", 1, { fetcher: down })).resolves.toEqual({
      status: "error",
      reason: "offline",
    });
    expect(down).toHaveBeenCalledTimes(2);
  });

  it("reports offline without calling PNCP when the browser is offline", async () => {
    const onLine = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    const fetcher = vi.fn();
    await expect(searchTenders("uniforme", 1, { fetcher })).resolves.toEqual({
      status: "error",
      reason: "offline",
    });
    expect(fetcher).not.toHaveBeenCalled();
    onLine.mockRestore();
  });
});

describe("fetchTender", () => {
  const consultaBody = {
    numeroControlePNCP: "45749819000194-1-000047/2026",
    objetoCompra: "Aquisição de uniforme escolar",
    orgaoEntidade: { razaoSocial: "Município de Campinas" },
    unidadeOrgao: { municipioNome: "Campinas" },
    modalidadeNome: "Pregão - Eletrônico",
    valorTotalEstimado: 480_000,
    dataEncerramentoProposta: "2026-12-18T10:00:00",
  };

  it("loads one tender from the PNCP consulta API", async () => {
    const fetcher = vi.fn().mockResolvedValue(jsonResponse(consultaBody));
    const result = await fetchTender("45749819000194-1-000047/2026", { fetcher });
    expect(fetcher.mock.calls[0]?.[0]).toBe(
      "https://pncp.gov.br/api/consulta/v1/orgaos/45749819000194/compras/2026/47"
    );
    expect(result).toEqual({
      status: "found",
      tender: {
        id: "45749819000194-1-000047/2026",
        object: "Aquisição de uniforme escolar",
        agency: "Município de Campinas",
        city: "Campinas",
        modality: "Pregão - Eletrônico",
        value: 480_000,
        closesAt: "2026-12-18T10:00:00",
        pncpUrl: "https://pncp.gov.br/app/editais/45749819000194/2026/47",
      },
    });
  });

  it("reads the publication and opening dates, dropping missing or invalid ones", async () => {
    const withDates = vi.fn().mockResolvedValue(
      jsonResponse({
        ...consultaBody,
        dataPublicacaoPncp: "2026-12-01T09:30:00",
        dataAberturaProposta: "2026-12-03T08:00:00",
      })
    );
    const found = await fetchTender("45749819000194-1-000047/2026", { fetcher: withDates });
    expect(found.status === "found" && found.tender).toMatchObject({
      publishedAt: "2026-12-01T09:30:00",
      opensAt: "2026-12-03T08:00:00",
      closesAt: "2026-12-18T10:00:00",
    });

    const invalid = vi.fn().mockResolvedValue(
      jsonResponse({
        ...consultaBody,
        dataPublicacaoPncp: "não informado",
        dataAberturaProposta: 7,
      })
    );
    const partial = await fetchTender("45749819000194-1-000047/2026", { fetcher: invalid });
    expect(partial.status === "found" && partial.tender.publishedAt).toBeUndefined();
    expect(partial.status === "found" && partial.tender.opensAt).toBeUndefined();
  });

  it("answers not found for an invalid id without calling PNCP, and for 404/204/empty", async () => {
    const fetcher = vi.fn();
    await expect(fetchTender("bad", { fetcher })).resolves.toEqual({ status: "not-found" });
    expect(fetcher).not.toHaveBeenCalled();
    for (const response of [
      jsonResponse({}, 404),
      new Response(null, { status: 204 }),
      jsonResponse({ objetoCompra: "" }),
    ]) {
      await expect(
        fetchTender("45749819000194-1-000047/2026", {
          fetcher: vi.fn().mockResolvedValue(response),
        })
      ).resolves.toEqual({ status: "not-found" });
    }
  });

  it("answers an error for other failures", async () => {
    await expect(
      fetchTender("45749819000194-1-000047/2026", {
        fetcher: vi.fn().mockResolvedValue(jsonResponse({}, 503)),
      })
    ).resolves.toEqual({ status: "error", reason: "unavailable" });
    await expect(
      fetchTender("45749819000194-1-000047/2026", {
        fetcher: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
      })
    ).resolves.toEqual({ status: "error", reason: "offline" });
  });
});

describe("formatTenderValue", () => {
  it.each([
    [null, "Valor não divulgado"],
    [0, "Valor não divulgado"],
    [48_500, "R$ 48.500,00"],
    [480_000, "R$ 480 mil"],
    [1_234_567, "R$ 1,2 mi"],
    [3_400_000_000, "R$ 3,4 bi"],
  ])("formats %s as %s", (value, expected) => {
    expect(formatTenderValue(value).replace(/\s/g, " ")).toBe(expected);
  });
});

describe("describeDeadline", () => {
  const now = new Date("2026-12-10T15:00:00-03:00");

  it.each([
    ["2026-12-22T23:59:59", "Propostas até 22/12 · faltam 12 dias", "neutral"],
    ["2026-12-15T23:59:59", "Propostas até 15/12 · faltam 5 dias", "soon"],
    ["2026-12-12T23:59:59", "Propostas até 12/12 · faltam 2 dias", "urgent"],
    ["2026-12-11T09:00:00", "Propostas até amanhã", "urgent"],
    ["2026-12-10T18:00:00", "Propostas até hoje", "urgent"],
    ["2026-12-10T12:00:00", "Prazo encerrado em 10/12", "muted"],
    ["2026-12-01T12:00:00Z", "Prazo encerrado em 01/12", "muted"],
  ])("describes %s", (closesAt, text, tone) => {
    expect(describeDeadline(closesAt, now)).toMatchObject({ text, tone });
  });

  it("uses the São Paulo calendar day and exposes a machine date", () => {
    expect(describeDeadline("2026-12-13T01:00:00Z", now)).toEqual({
      text: "Propostas até 12/12 · faltam 2 dias",
      tone: "urgent",
      dateTime: "2026-12-12",
    });
  });

  it("handles a missing or invalid date", () => {
    expect(describeDeadline(null, now)).toEqual({ text: "Prazo não informado", tone: "muted" });
    expect(describeDeadline("not a date", now)).toEqual({
      text: "Prazo não informado",
      tone: "muted",
    });
  });
});
