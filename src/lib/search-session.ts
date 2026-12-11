import type { Company } from "./cnpj-preview";
import type { Tender } from "./tender-search";

const SEARCH_PREFIX = "qore:search:";
const TENDER_PREFIX = "qore:tender:";
const COMPANY_PREFIX = "qore:search:cnpj:";
const LAST_SEARCH_KEY = "qore:last-search";
const GATE_EMAIL_KEY = "qore:gate-email";
const SEARCH_TTL_MS = 10 * 60 * 1000;

export interface CachedSearch {
  query: string;
  tenders: Tender[];
  total: number;
  scrollY: number;
  savedAt: number;
}

export interface CachedCompanySearch {
  company: Company;
  tenders: Tender[];
  lockedCount: number;
  scrollY: number;
  savedAt: number;
}

const read = (key: string): unknown => {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const write = (key: string, value: unknown): void => {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked (private mode): the cache is optional.
  }
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isTender = (value: unknown): value is Tender =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.object === "string" &&
  typeof value.pncpUrl === "string";

const isCachedSearch = (value: unknown): value is CachedSearch =>
  isRecord(value) &&
  typeof value.query === "string" &&
  typeof value.total === "number" &&
  typeof value.scrollY === "number" &&
  typeof value.savedAt === "number" &&
  Array.isArray(value.tenders) &&
  value.tenders.every(isTender);

const isCompany = (value: unknown): value is Company =>
  isRecord(value) &&
  typeof value.cnpj === "string" &&
  typeof value.name === "string" &&
  typeof value.status === "string" &&
  Array.isArray(value.terms);

const isCachedCompanySearch = (value: unknown): value is CachedCompanySearch =>
  isRecord(value) &&
  isCompany(value.company) &&
  typeof value.lockedCount === "number" &&
  typeof value.scrollY === "number" &&
  typeof value.savedAt === "number" &&
  Array.isArray(value.tenders) &&
  value.tenders.every(isTender);

const isFresh = (savedAt: number): boolean => Date.now() - savedAt <= SEARCH_TTL_MS;

export const saveSearch = (search: Omit<CachedSearch, "savedAt">): void => {
  write(`${SEARCH_PREFIX}${search.query}`, { ...search, savedAt: Date.now() });
  write(LAST_SEARCH_KEY, `/?q=${encodeURIComponent(search.query)}`);
};

export const readSearch = (query: string): CachedSearch | null => {
  const cached = read(`${SEARCH_PREFIX}${query}`);
  return isCachedSearch(cached) && isFresh(cached.savedAt) ? cached : null;
};

export const saveCompanySearch = (search: Omit<CachedCompanySearch, "savedAt">): void => {
  write(`${COMPANY_PREFIX}${search.company.cnpj}`, { ...search, savedAt: Date.now() });
  write(LAST_SEARCH_KEY, `/?cnpj=${search.company.cnpj}`);
};

export const readCompanySearch = (cnpj: string): CachedCompanySearch | null => {
  const cached = read(`${COMPANY_PREFIX}${cnpj}`);
  return isCachedCompanySearch(cached) && isFresh(cached.savedAt) ? cached : null;
};

export const saveTender = (tender: Tender): void => write(`${TENDER_PREFIX}${tender.id}`, tender);

export const readTender = (id: string): Tender | null => {
  const cached = read(`${TENDER_PREFIX}${id}`);
  return isTender(cached) ? cached : null;
};

export const lastSearchHref = (): string => {
  const href = read(LAST_SEARCH_KEY);
  return typeof href === "string" && href.startsWith("/?") ? href : "/";
};

export const clearLastSearch = (): void => {
  try {
    window.sessionStorage.removeItem(LAST_SEARCH_KEY);
  } catch {
    // Storage blocked: nothing was saved.
  }
};

export const readGateEmail = (): string => {
  const email = read(GATE_EMAIL_KEY);
  return typeof email === "string" ? email : "";
};

export const saveGateEmail = (email: string): void => write(GATE_EMAIL_KEY, email);

export const clearGateEmail = (): void => {
  try {
    window.sessionStorage.removeItem(GATE_EMAIL_KEY);
  } catch {
    // Storage blocked: nothing was saved.
  }
};
