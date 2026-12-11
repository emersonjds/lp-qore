"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { accessibleLabels } from "@/config/accessible-labels";
import { SEARCH_FIELD_ID } from "@/config/navigation";
import { cnpjCopy, resultsCopy, searchCopy } from "@/config/tender-search";
import { classifyQuery, formatCnpj, isValidCnpj, normalizeCnpj } from "@/lib/cnpj";
import { fetchCompany, searchByCnpjTerms, type Company } from "@/lib/cnpj-preview";
import { prefersReducedMotion } from "@/lib/motion-preferences";
import {
  clearLastSearch,
  readCompanySearch,
  readSearch,
  saveCompanySearch,
  saveSearch,
  saveTender,
} from "@/lib/search-session";
import {
  MAX_QUERY_LENGTH,
  MAX_RESULTS,
  MIN_QUERY_LENGTH,
  SEARCH_PAGE_SIZE,
  searchTenders,
  type FailureReason,
  type Tender,
  type TenderSearchResult,
} from "@/lib/tender-search";
import {
  CompanyResults,
  PncpPortalLink,
  SkeletonCards,
  type CompanyStage,
} from "./company-results";
import { TenderCard } from "./tender-card";

const ResultsDialog = dynamic(
  () => import("./results-dialog").then((module) => module.ResultsDialog),
  { ssr: false }
);

type Phase =
  | { kind: "idle" }
  | { kind: "loading"; query: string }
  | { kind: "results"; query: string; tenders: Tender[]; total: number }
  | { kind: "empty"; query: string }
  | { kind: "error"; query: string; reason: FailureReason }
  | { kind: "company-loading"; cnpj: string }
  | { kind: "company-missing"; cnpj: string }
  | { kind: "company-error"; cnpj: string; reason: FailureReason }
  | { kind: "company"; company: Company; stage: CompanyStage };

type UrlSearch = { kind: "keyword"; query: string } | { kind: "cnpj"; cnpj: string } | null;

type MoreStatus = "idle" | "loading" | "error";

interface TenderSearchProps {
  appUrl?: string | null;
}

interface RunOptions {
  push: boolean;
  scroll: boolean;
}

const SLOW_AFTER_MS = 1_500;
const TIMEOUT_MS = 8_000;
const FIELD_ERROR_ID = `${SEARCH_FIELD_ID}-erro`;
const RESULTS_HOST_ID = "hero-results";
const RESULTS_TITLE_ID = "resultados-titulo";
const SMALL_SCREEN_QUERY = "(width < 64rem)";

const panelTitle = (phase: Phase): string => {
  if (phase.kind === "results")
    return resultsCopy.count(phase.tenders.length, phase.total, phase.query);
  if (phase.kind === "company" && phase.stage.kind === "results")
    return cnpjCopy.resultCount(phase.company.name, phase.stage.tenders.length);
  return resultsCopy.panelTitle;
};

const shownCount = (phase: Phase): number | null => {
  if (phase.kind === "results") return phase.tenders.length;
  if (phase.kind === "company" && phase.stage.kind === "results") return phase.stage.tenders.length;
  return null;
};

const phaseHref = (phase: Phase): string => {
  if ("query" in phase) return `/?q=${encodeURIComponent(phase.query)}`;
  if ("cnpj" in phase) return `/?cnpj=${phase.cnpj}`;
  return phase.kind === "company" ? `/?cnpj=${phase.company.cnpj}` : "/";
};

const readSearchFromUrl = (): UrlSearch => {
  const params = new URLSearchParams(window.location.search);
  const cnpj = params.get("cnpj");
  if (cnpj !== null) {
    const normalized = normalizeCnpj(cnpj);
    return isValidCnpj(normalized) ? { kind: "cnpj", cnpj: normalized } : null;
  }
  const query = params.get("q")?.trim() ?? "";
  return query.length >= MIN_QUERY_LENGTH
    ? { kind: "keyword", query: query.slice(0, MAX_QUERY_LENGTH) }
    : null;
};

const validateQuery = (query: string): string => {
  if (!query) return searchCopy.errorEmpty;
  if (query.length < MIN_QUERY_LENGTH) return searchCopy.errorShort;
  return "";
};

const validateInput = (raw: string): string => {
  const input = classifyQuery(raw);
  if (input.kind === "keyword") return validateQuery(input.query);
  if (input.kind === "cpf") return cnpjCopy.errorCpf;
  if (input.kind === "malformed") return cnpjCopy.errorCnpjLength;
  return isValidCnpj(input.cnpj) ? "" : cnpjCopy.errorCnpjInvalid;
};

const loadingKey = (phase: Phase): string | null => {
  if (phase.kind === "loading") return phase.query;
  if (phase.kind === "company-loading") return phase.cnpj;
  if (phase.kind === "company" && phase.stage.kind === "loading") return phase.company.cnpj;
  return null;
};

const searchWithTimeout = async (
  query: string,
  page: number,
  controller: AbortController
): Promise<TenderSearchResult> => {
  const timeout = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  const result = await searchTenders(query, page, { signal: controller.signal });
  window.clearTimeout(timeout);
  return result;
};

const currentSearchUrl = () => `${window.location.pathname}${window.location.search}`;

// Dialogs push a same-URL history entry and pop it on close; that popstate must not reset the search.
let lastSyncedUrl: string | null = null;

const pushSearchUrl = (url: string) => {
  window.history.pushState(null, "", url);
  lastSyncedUrl = currentSearchUrl();
};

export const TenderSearch = ({ appUrl = null }: TenderSearchProps) => {
  const [value, setValue] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [moreStatus, setMoreStatus] = useState<MoreStatus>("idle");
  const [isSlow, setIsSlow] = useState(false);
  const [liveMessage, setLiveMessage] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isDialog, setIsDialog] = useState(false);
  const [panelHost, setPanelHost] = useState<HTMLElement | null>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const regionRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const phaseRef = useRef(phase);
  const pendingScrollRef = useRef(false);
  const restoreScrollRef = useRef<number | null>(null);
  const focusIndexRef = useRef<number | null>(null);

  phaseRef.current = phase;

  const openPanel = useCallback(() => {
    const isSmallScreen = window.matchMedia(SMALL_SCREEN_QUERY).matches;
    setIsDialog(isSmallScreen);
    setPanelHost(isSmallScreen ? null : document.getElementById(RESULTS_HOST_ID));
    setIsOpen(true);
  }, []);

  const startRequest = useCallback(() => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    openPanel();
    setFieldError("");
    setMoreStatus("idle");
    setIsSlow(false);
    return controller;
  }, [openPanel]);

  const watchSlow = useCallback((message: string) => {
    const timer = window.setTimeout(() => {
      setIsSlow(true);
      setLiveMessage(message);
    }, SLOW_AFTER_MS);
    return () => {
      window.clearTimeout(timer);
      setIsSlow(false);
    };
  }, []);

  const showResult = useCallback((query: string, result: TenderSearchResult) => {
    if (result.status === "error") {
      setPhase({ kind: "error", query, reason: result.reason });
      setLiveMessage("");
      return;
    }
    if (result.tenders.length === 0) {
      setPhase({ kind: "empty", query });
      setLiveMessage(resultsCopy.emptyTitle(query));
      return;
    }
    setPhase({ kind: "results", query, tenders: result.tenders, total: result.total });
    setLiveMessage(resultsCopy.count(result.tenders.length, result.total, query));
    saveSearch({ query, tenders: result.tenders, total: result.total, scrollY: 0 });
  }, []);

  const runSearch = useCallback(
    async (query: string, { push, scroll }: RunOptions) => {
      const controller = startRequest();
      if (push) pushSearchUrl(`/?q=${encodeURIComponent(query)}`);
      pendingScrollRef.current = scroll;

      const cached = readSearch(query);
      if (cached) {
        restoreScrollRef.current = scroll ? null : cached.scrollY;
        setPhase({ kind: "results", query, tenders: cached.tenders, total: cached.total });
        setLiveMessage(resultsCopy.count(cached.tenders.length, cached.total, query));
        return;
      }

      setPhase({ kind: "loading", query });
      setLiveMessage(resultsCopy.loadingLive);
      const stopSlow = watchSlow(resultsCopy.slow);
      const result = await searchWithTimeout(query, 1, controller);
      stopSlow();
      if (controllerRef.current !== controller) return;
      showResult(query, result);
    },
    [showResult, startRequest, watchSlow]
  );

  const loadCompanyTenders = useCallback(
    async (company: Company, controller: AbortController) => {
      setPhase({ kind: "company", company, stage: { kind: "loading" } });
      setLiveMessage(cnpjCopy.loadingTenders);
      const stopSlow = watchSlow(cnpjCopy.slow);
      const result = await searchByCnpjTerms(company.terms, { signal: controller.signal });
      stopSlow();
      if (controllerRef.current !== controller) return;
      if (result.status === "error") {
        setPhase({ kind: "company", company, stage: { kind: "error", reason: result.reason } });
        setLiveMessage("");
        return;
      }
      if (result.tenders.length === 0) {
        setPhase({ kind: "company", company, stage: { kind: "empty" } });
        setLiveMessage(cnpjCopy.emptyTitle);
        return;
      }
      const { tenders, lockedCount } = result;
      setPhase({ kind: "company", company, stage: { kind: "results", tenders, lockedCount } });
      setLiveMessage(cnpjCopy.resultCount(company.name, tenders.length));
      saveCompanySearch({ company, tenders, lockedCount, scrollY: 0 });
    },
    [watchSlow]
  );

  const runCompany = useCallback(
    async (cnpj: string, { push, scroll }: RunOptions) => {
      const controller = startRequest();
      if (push) pushSearchUrl(`/?cnpj=${cnpj}`);
      pendingScrollRef.current = scroll;

      const cached = readCompanySearch(cnpj);
      if (cached) {
        const { company, tenders, lockedCount } = cached;
        restoreScrollRef.current = scroll ? null : cached.scrollY;
        setPhase({ kind: "company", company, stage: { kind: "results", tenders, lockedCount } });
        setLiveMessage(cnpjCopy.resultCount(company.name, tenders.length));
        return;
      }

      setPhase({ kind: "company-loading", cnpj });
      setLiveMessage(cnpjCopy.loadingCompany);
      const stopSlow = watchSlow(cnpjCopy.slow);
      const result = await fetchCompany(cnpj, { signal: controller.signal });
      stopSlow();
      if (controllerRef.current !== controller) return;
      if (result.status !== "found") {
        setPhase(
          result.status === "not-found"
            ? { kind: "company-missing", cnpj }
            : { kind: "company-error", cnpj, reason: result.reason }
        );
        setLiveMessage("");
        return;
      }
      const { company } = result;
      if (company.status !== "ATIVA" || company.terms.length === 0) {
        const isActive = company.status === "ATIVA";
        setPhase({ kind: "company", company, stage: { kind: isActive ? "no-terms" : "inactive" } });
        setLiveMessage(isActive ? cnpjCopy.noTermsTitle : cnpjCopy.inactiveTitle);
        return;
      }
      await loadCompanyTenders(company, controller);
    },
    [loadCompanyTenders, startRequest, watchSlow]
  );

  const retryCompanyTenders = useCallback(
    (company: Company) => void loadCompanyTenders(company, startRequest()),
    [loadCompanyTenders, startRequest]
  );

  const reset = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setValue("");
    setFieldError("");
    setPhase({ kind: "idle" });
    setLiveMessage("");
    setIsOpen(false);
  }, []);

  useEffect(() => {
    const syncWithUrl = (event?: PopStateEvent) => {
      const url = currentSearchUrl();
      if (event && url === lastSyncedUrl) return;
      lastSyncedUrl = url;
      const search = readSearchFromUrl();
      if (!search) {
        reset();
        return;
      }
      if (search.kind === "cnpj") {
        setValue(formatCnpj(search.cnpj));
        void runCompany(search.cnpj, { push: false, scroll: false });
        return;
      }
      setValue(search.query);
      void runSearch(search.query, { push: false, scroll: false });
    };
    const retryWhenOnline = () => {
      const current = phaseRef.current;
      if (current.kind === "error" && current.reason === "offline")
        void runSearch(current.query, { push: false, scroll: false });
      if (current.kind === "company-error" && current.reason === "offline")
        void runCompany(current.cnpj, { push: false, scroll: false });
      if (
        current.kind === "company" &&
        current.stage.kind === "error" &&
        current.stage.reason === "offline"
      )
        retryCompanyTenders(current.company);
    };
    syncWithUrl();
    window.addEventListener("popstate", syncWithUrl);
    window.addEventListener("online", retryWhenOnline);
    return () => {
      window.removeEventListener("popstate", syncWithUrl);
      window.removeEventListener("online", retryWhenOnline);
      controllerRef.current?.abort();
    };
  }, [reset, retryCompanyTenders, runCompany, runSearch]);

  useEffect(() => {
    if (loadingKey(phase) !== null && phase.kind !== "company") return;
    if (phase.kind === "idle") return;
    if (pendingScrollRef.current) {
      pendingScrollRef.current = false;
      regionRef.current?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "nearest",
      });
      titleRef.current?.focus({ preventScroll: true });
    }
    if (restoreScrollRef.current !== null) {
      window.scrollTo(0, restoreScrollRef.current);
      restoreScrollRef.current = null;
    }
    if (focusIndexRef.current !== null) {
      const links = listRef.current?.querySelectorAll<HTMLAnchorElement>("a[data-tender-id]");
      links?.[focusIndexRef.current]?.focus();
      focusIndexRef.current = null;
    }
  }, [phase, isOpen]);

  const closeResults = () => {
    setIsOpen(false);
    clearLastSearch();
    if (window.location.search) window.history.replaceState(null, "", "/");
    fieldRef.current?.focus();
  };

  const startOver = () => {
    closeResults();
    setValue("");
  };

  const reopen = () => {
    pushSearchUrl(phaseHref(phase));
    openPanel();
    pendingScrollRef.current = true;
  };

  const closeOnEscape = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    event.preventDefault();
    closeResults();
  };

  const focusField = () => {
    if (isDialog) setIsOpen(false);
    fieldRef.current?.focus();
    fieldRef.current?.select();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const error = validateInput(value);
    if (error) {
      setFieldError(error);
      fieldRef.current?.focus();
      return;
    }
    const input = classifyQuery(value);
    const key = input.kind === "cnpj" ? input.cnpj : value.trim();
    if (loadingKey(phase) === key) return;
    if (input.kind === "cnpj") {
      setValue(formatCnpj(input.cnpj));
      void runCompany(input.cnpj, { push: true, scroll: true });
      return;
    }
    void runSearch(key, { push: true, scroll: true });
  };

  const handleChip = (chip: string) => {
    setValue(chip);
    void runSearch(chip, { push: true, scroll: true });
  };

  const handleBlur = () => {
    setFieldError(value.trim() ? validateInput(value) : "");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Escape" || !value) return;
    event.preventDefault();
    setValue("");
  };

  const refine = () => {
    closeResults();
    fieldRef.current?.select();
    fieldRef.current?.scrollIntoView({ block: "center" });
  };

  const clear = () => {
    reset();
    pushSearchUrl("/");
    fieldRef.current?.focus();
  };

  const loadMore = async () => {
    if (phase.kind !== "results" || moreStatus === "loading") return;
    const { query, tenders, total } = phase;
    setMoreStatus("loading");
    const controller = new AbortController();
    controllerRef.current = controller;
    const result = await searchWithTimeout(
      query,
      tenders.length / SEARCH_PAGE_SIZE + 1,
      controller
    );
    if (controllerRef.current !== controller) return;
    if (result.status === "error") {
      setMoreStatus("error");
      return;
    }
    const merged = [...tenders, ...result.tenders];
    focusIndexRef.current = tenders.length;
    setMoreStatus("idle");
    setPhase({ kind: "results", query, tenders: merged, total });
    setLiveMessage(resultsCopy.loadMoreDone(merged.length));
    saveSearch({ query, tenders: merged, total, scrollY: 0 });
  };

  const rememberOpenedTender = (event: MouseEvent<HTMLOListElement>) => {
    if (!(event.target instanceof Element)) return;
    const id = event.target.closest("a[data-tender-id]")?.getAttribute("data-tender-id");
    const scrollY = window.scrollY;
    if (phase.kind === "results") {
      const tender = phase.tenders.find((candidate) => candidate.id === id);
      if (!tender) return;
      saveTender(tender);
      saveSearch({ query: phase.query, tenders: phase.tenders, total: phase.total, scrollY });
    }
    if (phase.kind === "company" && phase.stage.kind === "results") {
      const { tenders, lockedCount } = phase.stage;
      const tender = tenders.find((candidate) => candidate.id === id);
      if (!tender) return;
      saveTender(tender);
      saveCompanySearch({ company: phase.company, tenders, lockedCount, scrollY });
    }
  };

  const isLoading = loadingKey(phase) !== null;

  const body = (
    <div ref={regionRef} id="resultados" aria-busy={isLoading} className="results-panel-body">
      {phase.kind === "loading" && (
        <div className="flex flex-col gap-3">
          <SkeletonCards count={3} />
          {isSlow && <p className="text-body-md text-muted-foreground">{resultsCopy.slow}</p>}
        </div>
      )}

      {phase.kind === "results" && (
        <div className="flex flex-col gap-4">
          <ol
            ref={listRef}
            aria-label={accessibleLabels.searchResults}
            onClick={rememberOpenedTender}
            className="flex flex-col gap-3"
          >
            {phase.tenders.map((tender, index) => (
              <TenderCard
                key={tender.id}
                tender={tender}
                position={index % SEARCH_PAGE_SIZE}
                isFirstBatch={index < SEARCH_PAGE_SIZE}
              />
            ))}
          </ol>
          {moreStatus === "loading" && <SkeletonCards count={2} />}
          {moreStatus === "error" && (
            <div role="alert" className="flex flex-col items-start gap-2">
              <p className="text-body-md text-foreground">{resultsCopy.loadMoreError}</p>
              <Button type="button" variant="outline" onClick={loadMore}>
                {resultsCopy.retry}
              </Button>
            </div>
          )}
          {phase.tenders.length >= MAX_RESULTS ? (
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-body-md text-muted-foreground">{resultsCopy.limit}</p>
              <Button type="button" variant="ghost" size="sm" onClick={refine}>
                {resultsCopy.refine}
              </Button>
            </div>
          ) : (
            phase.total > phase.tenders.length &&
            moreStatus !== "error" && (
              <Button
                type="button"
                variant="outline"
                aria-disabled={moreStatus === "loading" || undefined}
                onClick={loadMore}
                className="self-center"
              >
                {moreStatus === "loading" ? resultsCopy.loadMoreLoading : resultsCopy.loadMore}
              </Button>
            )
          )}
        </div>
      )}

      {phase.kind === "empty" && (
        <div className="flex flex-col items-start gap-3">
          <h2 className="text-title-md text-foreground">{resultsCopy.emptyTitle(phase.query)}</h2>
          <p className="text-body-md text-muted-foreground">{resultsCopy.emptyHint}</p>
          <Button type="button" variant="outline" onClick={clear}>
            {resultsCopy.clear}
          </Button>
        </div>
      )}

      {phase.kind === "error" && (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p className="text-title-md text-foreground">
            {phase.reason === "offline" ? resultsCopy.offline : resultsCopy.errorTitle}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              onClick={() => void runSearch(phase.query, { push: false, scroll: false })}
            >
              {resultsCopy.retry}
            </Button>
            <PncpPortalLink />
          </div>
        </div>
      )}

      {phase.kind === "company-loading" && (
        <div className="flex flex-col gap-3">
          <div aria-hidden="true" className="h-36 rounded-xl bg-surface-low" data-skeleton />
          <SkeletonCards count={3} />
          {isSlow && <p className="text-body-md text-muted-foreground">{cnpjCopy.slow}</p>}
        </div>
      )}

      {phase.kind === "company-missing" && (
        <div role="alert" className="flex flex-col items-start gap-2">
          <p className="text-title-md text-foreground">{cnpjCopy.notFoundTitle}</p>
          <p className="text-body-md text-muted-foreground">{cnpjCopy.notFoundHint}</p>
        </div>
      )}

      {phase.kind === "company-error" && (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p className="text-title-md text-foreground">
            {phase.reason === "offline" ? resultsCopy.offline : cnpjCopy.downTitle}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              onClick={() => void runCompany(phase.cnpj, { push: false, scroll: false })}
            >
              {cnpjCopy.retry}
            </Button>
            <Button type="button" variant="outline" onClick={focusField}>
              {cnpjCopy.searchByProduct}
            </Button>
          </div>
        </div>
      )}

      {phase.kind === "company" && (
        <CompanyResults
          company={phase.company}
          stage={phase.stage}
          appUrl={appUrl}
          isSlow={isSlow}
          listRef={listRef}
          onRetry={() => retryCompanyTenders(phase.company)}
          onSearchByProduct={focusField}
          onOpenTender={rememberOpenedTender}
        />
      )}
    </div>
  );

  const title = panelTitle(phase);
  const panelActions = (
    <div className="flex shrink-0 items-center gap-1">
      <Button type="button" variant="ghost" size="sm" onClick={startOver}>
        {resultsCopy.newSearch}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={accessibleLabels.closeResults}
        onClick={closeResults}
      >
        <X aria-hidden="true" className="size-5" />
      </Button>
    </div>
  );
  const panel = (
    <section
      aria-labelledby={RESULTS_TITLE_ID}
      data-tone="dark"
      data-layout={panelHost ? "hero" : "inline"}
      onKeyDown={closeOnEscape}
      className="results-panel"
    >
      <div className="results-panel-header">
        <h2 id={RESULTS_TITLE_ID} ref={titleRef} tabIndex={-1} className="results-panel-title">
          {title}
        </h2>
        {panelActions}
      </div>
      {body}
    </section>
  );
  const renderPanel = () => {
    if (isDialog)
      return (
        <ResultsDialog
          title={title}
          titleRef={titleRef}
          returnFocusRef={fieldRef}
          actions={panelActions}
          onClose={closeResults}
        >
          {body}
        </ResultsDialog>
      );
    return panelHost ? createPortal(panel, panelHost) : panel;
  };

  return (
    <div className="flex flex-col gap-5">
      <form
        role="search"
        action="/"
        method="get"
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-1"
      >
        <label htmlFor={SEARCH_FIELD_ID} className="sr-only">
          {searchCopy.label}
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            ref={fieldRef}
            id={SEARCH_FIELD_ID}
            name="q"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            maxLength={MAX_QUERY_LENGTH}
            placeholder={cnpjCopy.placeholder}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            aria-invalid={Boolean(fieldError)}
            aria-describedby={fieldError ? FIELD_ERROR_ID : undefined}
            className="h-12 scroll-mt-24 sm:flex-1"
          />
          <Button
            type="submit"
            size="lg"
            data-cta="hero-primary"
            aria-disabled={isLoading || undefined}
          >
            {isLoading ? searchCopy.submitLoading : searchCopy.submit}
          </Button>
        </div>
        <p id={FIELD_ERROR_ID} className="min-h-5 text-caption text-destructive-text">
          {fieldError}
        </p>
      </form>

      {!isOpen && phase.kind !== "idle" && (
        <Button type="button" variant="outline" size="sm" className="self-start" onClick={reopen}>
          {resultsCopy.reopen(shownCount(phase))}
        </Button>
      )}

      <div className="flex flex-col gap-2 px-1.5 md:px-0">
        <p className="text-label-md text-muted-foreground">{searchCopy.chipsLabel}</p>
        <ul className="flex flex-wrap gap-2">
          {searchCopy.chips.map((chip) => (
            <li key={chip}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => handleChip(chip)}
              >
                {chip}
              </Button>
            </li>
          ))}
        </ul>
      </div>
      <p className="px-1.5 text-caption text-muted-foreground md:px-0">{cnpjCopy.helper}</p>

      <p role="status" aria-live="polite" className="sr-only">
        {liveMessage}
      </p>

      {isOpen && phase.kind !== "idle" && renderPanel()}
    </div>
  );
};
