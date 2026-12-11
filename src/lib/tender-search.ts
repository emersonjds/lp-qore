import { cardCopy } from "@/config/tender-search";

export interface Tender {
  id: string;
  object: string;
  agency: string;
  city: string;
  modality: string;
  value: number | null;
  publishedAt?: string | undefined;
  opensAt?: string | undefined;
  closesAt: string | null;
  pncpUrl: string;
}

export type FailureReason = "offline" | "unavailable";

export type TenderSearchResult =
  | { status: "success"; tenders: Tender[]; total: number }
  | { status: "error"; reason: FailureReason };

export type TenderLookupResult =
  | { status: "found"; tender: Tender }
  | { status: "not-found" }
  | { status: "error"; reason: FailureReason };

export type DeadlineTone = "neutral" | "soon" | "urgent" | "muted";

export interface Deadline {
  text: string;
  tone: DeadlineTone;
  dateTime?: string;
}

interface RequestOptions {
  fetcher?: typeof fetch;
  signal?: AbortSignal;
}

export const SEARCH_PAGE_SIZE = 10;
export const MAX_RESULTS = 30;
export const MIN_QUERY_LENGTH = 3;
export const MAX_QUERY_LENGTH = 120;

const SEARCH_ENDPOINT = "https://pncp.gov.br/api/search/";
const CONSULTA_ENDPOINT = "https://pncp.gov.br/api/consulta/v1/orgaos";
const PNCP_PAGE = "https://pncp.gov.br/app/editais";
const TENDER_ID_PATTERN = /^(\d{14})-\d+-(\d+)\/(\d{4})$/;
const TIME_ZONE = "America/Sao_Paulo";
const SAO_PAULO_OFFSET = "-03:00";
const DAY_MS = 24 * 60 * 60 * 1000;

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export const readString = (record: Record<string, unknown>, key: string): string => {
  const value = record[key];
  return typeof value === "string" ? value.trim() : "";
};

const readPositiveNumber = (record: Record<string, unknown>, key: string): number | null => {
  const value = record[key];
  return typeof value === "number" && value > 0 ? value : null;
};

export const parseTenderId = (id: string) => {
  const match = TENDER_ID_PATTERN.exec(id);
  if (!match) return null;
  const [, cnpj = "", sequence = "", year = ""] = match;
  return { cnpj, year, sequence: String(Number(sequence)) };
};

export const buildPncpUrl = (id: string): string | null => {
  const parts = parseTenderId(id);
  return parts ? `${PNCP_PAGE}/${parts.cnpj}/${parts.year}/${parts.sequence}` : null;
};

export const buildSearchUrl = (query: string, page: number): string =>
  `${SEARCH_ENDPOINT}?${new URLSearchParams({
    q: query,
    tipos_documento: "edital",
    ordenacao: "-data",
    pagina: String(page),
    tam_pagina: String(SEARCH_PAGE_SIZE),
    status: "recebendo_proposta",
    ufs: "SP",
  }).toString()}`;

const toTender = (item: unknown): Tender | null => {
  if (!isRecord(item)) return null;
  const id = readString(item, "numero_controle_pncp");
  const object = readString(item, "description") || readString(item, "title");
  const pncpUrl = buildPncpUrl(id);
  if (!pncpUrl || !object) return null;
  return {
    id,
    object,
    agency: readString(item, "orgao_nome"),
    city: readString(item, "municipio_nome"),
    modality: readString(item, "modalidade_licitacao_nome"),
    value: readPositiveNumber(item, "valor_global"),
    closesAt: readString(item, "data_fim_vigencia") || null,
    pncpUrl,
  };
};

export const isOffline = (): boolean =>
  typeof navigator !== "undefined" && navigator.onLine === false;

type FetchOutcome = { response: Response } | { reason: FailureReason };

const fetchWithRetry = async (
  url: string,
  { fetcher = fetch, signal }: RequestOptions
): Promise<FetchOutcome> => {
  if (isOffline()) return { reason: "offline" };
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return { response: await fetcher(url, { signal }) };
    } catch (error) {
      if (!(error instanceof TypeError)) return { reason: "unavailable" };
    }
  }
  return { reason: "offline" };
};

export const searchTenders = async (
  query: string,
  page: number,
  options: RequestOptions = {}
): Promise<TenderSearchResult> => {
  const outcome = await fetchWithRetry(buildSearchUrl(query, page), options);
  if ("reason" in outcome) return { status: "error", reason: outcome.reason };
  try {
    if (!outcome.response.ok) return { status: "error", reason: "unavailable" };
    const body: unknown = await outcome.response.json();
    if (!isRecord(body) || !Array.isArray(body.items))
      return { status: "error", reason: "unavailable" };
    const tenders = body.items.map(toTender).filter((tender) => tender !== null);
    const total = typeof body.total === "number" ? body.total : tenders.length;
    return { status: "success", tenders, total };
  } catch {
    return { status: "error", reason: "unavailable" };
  }
};

const readDate = (record: Record<string, unknown>, key: string): string | undefined => {
  const value = readString(record, key);
  return value && !Number.isNaN(parsePncpDate(value).getTime()) ? value : undefined;
};

const toConsultaTender = (id: string, body: unknown): Tender | null => {
  if (!isRecord(body)) return null;
  const object = readString(body, "objetoCompra");
  if (!object) return null;
  return {
    id,
    object,
    agency: isRecord(body.orgaoEntidade) ? readString(body.orgaoEntidade, "razaoSocial") : "",
    city: isRecord(body.unidadeOrgao) ? readString(body.unidadeOrgao, "municipioNome") : "",
    modality: readString(body, "modalidadeNome"),
    value: readPositiveNumber(body, "valorTotalEstimado"),
    publishedAt: readDate(body, "dataPublicacaoPncp"),
    opensAt: readDate(body, "dataAberturaProposta"),
    closesAt: readString(body, "dataEncerramentoProposta") || null,
    pncpUrl: buildPncpUrl(id) ?? PNCP_PAGE,
  };
};

export const fetchTender = async (
  id: string,
  options: RequestOptions = {}
): Promise<TenderLookupResult> => {
  const parts = parseTenderId(id);
  if (!parts) return { status: "not-found" };
  const url = `${CONSULTA_ENDPOINT}/${parts.cnpj}/compras/${parts.year}/${parts.sequence}`;
  const outcome = await fetchWithRetry(url, options);
  if ("reason" in outcome) return { status: "error", reason: outcome.reason };
  const { response } = outcome;
  if (response.status === 404 || response.status === 204) return { status: "not-found" };
  if (!response.ok) return { status: "error", reason: "unavailable" };
  try {
    const tender = toConsultaTender(id, await response.json());
    return tender ? { status: "found", tender } : { status: "not-found" };
  } catch {
    return { status: "error", reason: "unavailable" };
  }
};

const compactNumber = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const fullCurrency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const formatTenderValue = (value: number | null): string => {
  if (!value) return cardCopy.valueUnknown;
  if (value < 100_000) return fullCurrency.format(value);
  if (value < 1_000_000) return `R$ ${Math.round(value / 1_000)} mil`;
  if (value < 1_000_000_000) return `R$ ${compactNumber.format(value / 1_000_000)} mi`;
  return `R$ ${compactNumber.format(value / 1_000_000_000)} bi`;
};

const calendarDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const dayMonth = new Intl.DateTimeFormat("pt-BR", {
  timeZone: TIME_ZONE,
  day: "2-digit",
  month: "2-digit",
});

const parsePncpDate = (value: string): Date => {
  const hasZone = /(Z|[+-]\d{2}:\d{2})$/.test(value);
  return new Date(hasZone ? value : `${value}${SAO_PAULO_OFFSET}`);
};

const fullDate = new Intl.DateTimeFormat("pt-BR", {
  timeZone: TIME_ZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export const formatTenderDate = (value: string): string => fullDate.format(parsePncpDate(value));

export const tenderDateTime = (value: string): string => calendarDay.format(parsePncpDate(value));

export const tenderTimestamp = (value: string): number => parsePncpDate(value).getTime();

export const describeDeadline = (closesAt: string | null, now: Date = new Date()): Deadline => {
  const closing = closesAt ? parsePncpDate(closesAt) : null;
  if (!closing || Number.isNaN(closing.getTime()))
    return { text: cardCopy.deadlineUnknown, tone: "muted" };

  const dateTime = calendarDay.format(closing);
  const date = dayMonth.format(closing);
  if (closing.getTime() < now.getTime())
    return { text: cardCopy.deadlinePassed(date), tone: "muted", dateTime };

  const daysLeft = Math.round(
    (Date.parse(dateTime) - Date.parse(calendarDay.format(now))) / DAY_MS
  );
  if (daysLeft === 0) return { text: cardCopy.deadlineToday, tone: "urgent", dateTime };
  if (daysLeft === 1) return { text: cardCopy.deadlineTomorrow, tone: "urgent", dateTime };
  const text = cardCopy.deadlineDays(date, daysLeft);
  if (daysLeft < 3) return { text, tone: "urgent", dateTime };
  return { text, tone: daysLeft <= 7 ? "soon" : "neutral", dateTime };
};
