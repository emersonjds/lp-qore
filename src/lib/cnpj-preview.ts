import { CNAE_GENERIC_WORDS, cnpjCopy } from "@/config/tender-search";
import {
  isOffline,
  isRecord,
  readString,
  searchTenders,
  type FailureReason,
  type Tender,
} from "./tender-search";

export const PREVIEW_SIZE = 5;
const MAX_TERMS = 3;
const WORDS_PER_TERM = 3;
const REQUEST_TIMEOUT_MS = 8_000;
const TERM_SPACING_MS = 1_000;
const TERM_CUTOFF_MS = 12_000;
const COMPANY_ENDPOINT = "https://brasilapi.com.br/api/cnpj/v1";
const ACTIVE_CODE = 2;
const LOWERCASE_CITY_WORDS = new Set(["de", "da", "do", "das", "dos", "e"]);

export type CompanyStatus = keyof typeof cnpjCopy.statusLabels | "ATIVA";
export type CompanySize = keyof typeof cnpjCopy.sizeLabels;

export interface Company {
  cnpj: string;
  name: string;
  activity: string;
  size: CompanySize | null;
  city: string;
  uf: string;
  status: CompanyStatus;
  terms: string[];
}

export type CompanyLookupResult =
  | { status: "found"; company: Company }
  | { status: "not-found" }
  | { status: "error"; reason: FailureReason };

export interface TenderBatch {
  tenders: Tender[];
  total: number;
}

export interface CompanyTenders {
  tenders: Tender[];
  lockedCount: number;
}

export type CompanyTendersResult =
  ({ status: "success" } & CompanyTenders) | { status: "error"; reason: FailureReason };

interface RequestOptions {
  fetcher?: typeof fetch;
  signal?: AbortSignal;
}

const toWords = (text: string): string[] =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);

export const buildTerms = (descriptions: string[]): string[] =>
  descriptions.reduce<string[]>((terms, description) => {
    if (terms.length >= MAX_TERMS) return terms;
    const words = toWords(description)
      .filter((word) => !CNAE_GENERIC_WORDS.has(word))
      .slice(0, WORDS_PER_TERM);
    if (words.length === 0) return terms;
    const isCovered = terms.some((term) => {
      const queued = new Set(term.split(" "));
      return words.every((word) => queued.has(word));
    });
    return isCovered ? terms : [...terms, words.join(" ")];
  }, []);

const toTitleCase = (text: string): string =>
  toWords(text)
    .map((word) =>
      LOWERCASE_CITY_WORDS.has(word) ? word : `${word.charAt(0).toUpperCase()}${word.slice(1)}`
    )
    .join(" ");

const isInactiveStatus = (value: string): value is keyof typeof cnpjCopy.statusLabels =>
  Object.hasOwn(cnpjCopy.statusLabels, value);

const isCompanySize = (value: string): value is CompanySize =>
  Object.hasOwn(cnpjCopy.sizeLabels, value);

const readStatus = (body: Record<string, unknown>): CompanyStatus => {
  const description = readString(body, "descricao_situacao_cadastral").toUpperCase();
  if (!description) return body.situacao_cadastral === ACTIVE_CODE ? "ATIVA" : "OTHER";
  if (description === "ATIVA") return "ATIVA";
  return isInactiveStatus(description) ? description : "OTHER";
};

const readSize = (body: Record<string, unknown>): CompanySize | null => {
  const size = readString(body, "porte");
  return isCompanySize(size) ? size : null;
};

const readSecondaryActivities = (body: Record<string, unknown>): string[] =>
  Array.isArray(body.cnaes_secundarios)
    ? body.cnaes_secundarios.filter(isRecord).map((cnae) => readString(cnae, "descricao"))
    : [];

export const parseCompany = (body: unknown): Company | null => {
  if (!isRecord(body)) return null;
  const cnpj = readString(body, "cnpj");
  const name = (readString(body, "nome_fantasia") || readString(body, "razao_social"))
    .replace(/\s\d{11}$/, "")
    .trim();
  if (!cnpj || !name) return null;
  const activity = readString(body, "cnae_fiscal_descricao");
  return {
    cnpj,
    name,
    activity,
    size: readSize(body),
    city: toTitleCase(readString(body, "municipio")),
    uf: readString(body, "uf"),
    status: readStatus(body),
    terms: buildTerms([activity, ...readSecondaryActivities(body)]),
  };
};

export const mergeTenders = (batches: TenderBatch[]): CompanyTenders => {
  const unique = new Map<string, Tender>();
  batches.forEach((batch) =>
    batch.tenders.forEach((tender) => {
      if (!unique.has(tender.id)) unique.set(tender.id, tender);
    })
  );
  const tenders = [...unique.values()].slice(0, PREVIEW_SIZE);
  const largestTotal = Math.max(0, ...batches.map((batch) => batch.total));
  return {
    tenders,
    lockedCount: Math.max(0, Math.max(unique.size, largestTotal) - tenders.length),
  };
};

const withTimeout = async <Result>(
  signal: AbortSignal | undefined,
  run: (requestSignal: AbortSignal) => Promise<Result>
): Promise<Result> => {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) abort();
  signal?.addEventListener("abort", abort);
  const timer = setTimeout(abort, REQUEST_TIMEOUT_MS);
  try {
    return await run(controller.signal);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }
};

export const fetchCompany = async (
  cnpj: string,
  { fetcher = fetch, signal }: RequestOptions = {}
): Promise<CompanyLookupResult> => {
  if (isOffline()) return { status: "error", reason: "offline" };
  try {
    return await withTimeout(signal, async (requestSignal) => {
      const response = await fetcher(`${COMPANY_ENDPOINT}/${cnpj}`, { signal: requestSignal });
      if (response.status === 400 || response.status === 404) return { status: "not-found" };
      if (!response.ok) return { status: "error", reason: "unavailable" };
      const company = parseCompany(await response.json());
      return company ? { status: "found", company } : { status: "error", reason: "unavailable" };
    });
  } catch {
    return { status: "error", reason: "unavailable" };
  }
};

const pause = (milliseconds: number, signal: AbortSignal | undefined): Promise<void> =>
  new Promise((resolve) => {
    const timer = setTimeout(resolve, milliseconds);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true }
    );
  });

const countUnique = (batches: TenderBatch[]): number =>
  new Set(batches.flatMap((batch) => batch.tenders.map((tender) => tender.id))).size;

export const searchByCnpjTerms = async (
  terms: string[],
  { fetcher, signal }: RequestOptions = {}
): Promise<CompanyTendersResult> => {
  const startedAt = Date.now();
  const batches: TenderBatch[] = [];
  let reason: FailureReason = "unavailable";
  for (const [index, term] of terms.entries()) {
    if (index > 0) {
      if (Date.now() - startedAt >= TERM_CUTOFF_MS) break;
      await pause(TERM_SPACING_MS, signal);
    }
    if (signal?.aborted) break;
    const result = await withTimeout(signal, (requestSignal) =>
      searchTenders(term, 1, { fetcher, signal: requestSignal })
    );
    if (result.status === "error") {
      reason = result.reason;
      continue;
    }
    batches.push(result);
    if (countUnique(batches) >= PREVIEW_SIZE) break;
  }
  return batches.length === 0
    ? { status: "error", reason }
    : { status: "success", ...mergeTenders(batches) };
};
