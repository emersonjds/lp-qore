"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import {
  Building2,
  CalendarClock,
  CalendarDays,
  ChevronLeft,
  ExternalLink,
  FileText,
  Gavel,
  Lock,
  MapPin,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { accessibleLabels } from "@/config/accessible-labels";
import { tenderCopy } from "@/config/tender-search";
import { lastSearchHref, readTender, saveTender } from "@/lib/search-session";
import {
  buildPncpUrl,
  describeDeadline,
  fetchTender,
  formatTenderDate,
  formatTenderValue,
  type Tender,
} from "@/lib/tender-search";
import { toSentenceCase } from "@/lib/tender-title";
import { GateButton } from "./gate-button";
import { SimilarTenders } from "./similar-tenders";
import { DeadlineChip } from "./tender-card";
import { TenderTimeline } from "./tender-timeline";

type View =
  | { kind: "loading" }
  | { kind: "found"; tender: Tender }
  | { kind: "not-found"; pncpUrl: string | null }
  | { kind: "error" };

interface TenderPreviewProps {
  appUrl: string | null;
}

const readId = (): string => new URLSearchParams(window.location.search).get("id") ?? "";

const HEADING_CLASS =
  "font-display text-headline-lg-mobile text-pretty text-snow outline-none focus-visible:shadow-none! md:text-headline-lg";

const LONG_TITLE_LENGTH = 160;

const PncpLink = ({ href, label }: { href: string; label: string }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex min-h-11 w-fit items-center gap-2 text-label-md text-primary underline underline-offset-4"
  >
    {label}
    <span className="sr-only">{` (${accessibleLabels.newTab})`}</span>
    <ExternalLink aria-hidden="true" className="size-4" />
  </a>
);

const LoadingSkeleton = () => (
  <div aria-hidden="true" className="mt-6 flex flex-col gap-4">
    <div className="h-6 w-40 rounded-full bg-snow/15" />
    <div className="h-10 w-3/4 rounded-md bg-snow/15" />
    <div className="h-10 w-1/2 rounded-md bg-snow/15" />
  </div>
);

const SummaryPreview = ({ children }: { children: ReactNode }) => (
  <section
    aria-labelledby="qore-summary-title"
    className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6 shadow-xs"
  >
    <div className="flex items-center gap-2">
      <FileText aria-hidden="true" className="size-5 text-primary" />
      <h2 id="qore-summary-title" className="text-title-md text-foreground">
        {tenderCopy.summaryTitle}
      </h2>
    </div>
    <p className="text-body-md text-muted-foreground">{tenderCopy.summaryLead}</p>
    <ul className="grid gap-3 sm:grid-cols-2">
      {tenderCopy.summaryBlocks.map((block) => (
        <li key={block} className="flex flex-col gap-3 rounded-lg border border-border p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-label-md text-foreground">{block}</h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-surface-low px-2 py-0.5 text-label-sm text-muted-foreground">
              {tenderCopy.summaryCite}
              <span aria-hidden="true" className="h-2 w-4 rounded-full bg-border" />
            </span>
          </div>
          <div aria-hidden="true" className="flex flex-col gap-2 blur-[2px] select-none">
            <span className="h-2 w-full rounded-full bg-surface-low" />
            <span className="h-2 w-5/6 rounded-full bg-surface-low" />
            <span className="h-2 w-2/3 rounded-full bg-surface-low" />
          </div>
        </li>
      ))}
    </ul>
    <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="inline-flex items-center gap-2 text-body-md text-foreground">
        <Lock aria-hidden="true" className="size-4 shrink-0 text-primary" />
        {tenderCopy.summaryLocked}
      </p>
      {children}
    </div>
  </section>
);

export const TenderPreview = ({ appUrl }: TenderPreviewProps) => {
  const [view, setView] = useState<View>({ kind: "loading" });
  const [backHref, setBackHref] = useState("/");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusedKindRef = useRef<View["kind"]>("loading");

  const load = useCallback(async () => {
    const id = readId();
    const cached = readTender(id);
    setView(cached ? { kind: "found", tender: cached } : { kind: "loading" });
    const result = await fetchTender(id);
    if (result.status === "found") {
      saveTender(result.tender);
      setView({ kind: "found", tender: result.tender });
      return;
    }
    if (result.status === "not-found") {
      setView({ kind: "not-found", pncpUrl: buildPncpUrl(id) });
      return;
    }
    if (!cached) setView({ kind: "error" });
  }, []);

  useEffect(() => {
    setBackHref(lastSearchHref());
    void load();
  }, [load]);

  useEffect(() => {
    if (view.kind === "loading") return;
    if (view.kind === "found") document.title = tenderCopy.documentTitle(view.tender.object);
    if (view.kind === "not-found") document.title = tenderCopy.notFoundDocumentTitle;
    if (focusedKindRef.current === view.kind) return;
    focusedKindRef.current = view.kind;
    headingRef.current?.focus();
  }, [view]);

  const goBack = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!document.referrer.startsWith(`${window.location.origin}/`)) return;
    event.preventDefault();
    window.history.back();
  };

  const tender = view.kind === "found" ? view.tender : null;
  const deadline = tender ? describeDeadline(tender.closesAt) : null;
  const gateTender = tender
    ? { id: tender.id, object: tender.object, agency: tender.agency }
    : undefined;
  const displayTitle = tender ? toSentenceCase(tender.object) : "";
  const showFullTitle =
    tender !== null && (displayTitle !== tender.object || tender.object.length > LONG_TITLE_LENGTH);
  const facts: [LucideIcon, string, string][] = tender
    ? [
        [Building2, tenderCopy.fields.agency, tender.agency],
        [MapPin, tenderCopy.fields.city, tender.city],
        [Gavel, tenderCopy.fields.modality, tender.modality],
        [Wallet, tenderCopy.fields.value, formatTenderValue(tender.value)],
        [
          CalendarDays,
          tenderCopy.fields.publishedAt,
          tender.publishedAt ? formatTenderDate(tender.publishedAt) : "",
        ],
        [
          CalendarClock,
          tenderCopy.fields.opensAt,
          tender.opensAt ? formatTenderDate(tender.opensAt) : "",
        ],
      ]
    : [];

  return (
    <main
      id="conteudo"
      tabIndex={-1}
      aria-busy={view.kind === "loading"}
      className="min-h-[80svh] pb-32 lg:pb-16"
    >
      <section data-tone="dark" className="relative isolate overflow-hidden bg-mesh-dark text-snow">
        <span aria-hidden="true" className="bg-grain absolute inset-0 -z-10" />
        <span
          aria-hidden="true"
          className="absolute -top-32 -right-24 -z-10 size-[480px] rounded-full bg-luz/15 blur-3xl"
        />
        <Container className="max-w-[1040px] pt-6 pb-10 md:pt-8 md:pb-14">
          <a
            href={backHref}
            onClick={goBack}
            className="inline-flex min-h-11 items-center gap-1 text-label-md text-luz-soft hover:text-snow"
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
            {tenderCopy.back}
          </a>
          <p aria-live="polite" className="sr-only">
            {view.kind === "loading" ? tenderCopy.loadingLive : ""}
          </p>

          {view.kind === "loading" && <LoadingSkeleton />}

          {tender && deadline && (
            <div className="mt-2 flex flex-col gap-4">
              <nav aria-label={tenderCopy.breadcrumbLabel}>
                <ol className="flex flex-wrap items-center gap-2 text-label-md text-snow-muted">
                  <li>
                    <a href={backHref} onClick={goBack} className="hover:text-snow">
                      {tenderCopy.breadcrumbRoot}
                    </a>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li aria-current="page" className="text-snow">
                    {tender.city}
                  </li>
                </ol>
              </nav>
              <div className="flex flex-wrap items-center gap-2">
                <DeadlineChip deadline={deadline} />
                {tender.modality && (
                  <span className="inline-flex items-center rounded-full border border-snow/25 px-3 py-1 text-label-sm text-snow">
                    {tender.modality}
                  </span>
                )}
                <span className="text-label-sm text-snow-muted">
                  {`${tenderCopy.controlNumber}: `}
                  <span className="tabular-nums">{tender.id}</span>
                </span>
              </div>
              <h1
                ref={headingRef}
                tabIndex={-1}
                className={`${HEADING_CLASS} line-clamp-3 max-w-[36ch]`}
              >
                {displayTitle}
              </h1>
              {showFullTitle && (
                <details className="max-w-[72ch] text-body-md text-snow-muted">
                  <summary className="min-h-11 cursor-pointer py-2 text-label-md text-luz-soft">
                    {tenderCopy.fullTitle}
                  </summary>
                  <p>{tender.object}</p>
                </details>
              )}
            </div>
          )}

          {view.kind === "not-found" && (
            <div className="mt-4 flex flex-col items-start gap-4">
              <h1 ref={headingRef} tabIndex={-1} className={HEADING_CLASS}>
                {tenderCopy.notFoundTitle}
              </h1>
              <p className="text-body-lg text-snow-muted">{tenderCopy.notFoundBody}</p>
            </div>
          )}

          {view.kind === "error" && (
            <div className="mt-4 flex flex-col items-start gap-4">
              <h1 ref={headingRef} tabIndex={-1} className={HEADING_CLASS}>
                {tenderCopy.errorTitle}
              </h1>
              <Button type="button" onClick={() => void load()}>
                {tenderCopy.retry}
              </Button>
            </div>
          )}
        </Container>
      </section>

      <Container className="max-w-[1040px] py-8 md:py-12">
        {view.kind === "loading" && (
          <div aria-hidden="true" className="grid gap-4 sm:grid-cols-2">
            <div className="h-24 rounded-xl bg-surface-low" />
            <div className="h-24 rounded-xl bg-surface-low" />
          </div>
        )}

        {tender && deadline && (
          <div data-tender-details className="grid gap-8 lg:grid-cols-[1fr_340px]">
            <div className="flex flex-col gap-6">
              <dl className="grid gap-4 sm:grid-cols-2">
                {facts
                  .filter(([, , detail]) => detail)
                  .map(([Icon, label, detail]) => (
                    <div
                      key={label}
                      className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-xs"
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-low text-primary">
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <div className="flex min-w-0 flex-col gap-1">
                        <dt className="text-label-md text-muted-foreground">{label}</dt>
                        <dd className="text-body-lg break-words text-foreground">{detail}</dd>
                      </div>
                    </div>
                  ))}
              </dl>
              <TenderTimeline tender={tender} />
              <PncpLink href={tender.pncpUrl} label={tenderCopy.pncpLink} />
              <SummaryPreview>
                <GateButton
                  label={tenderCopy.primary}
                  appUrl={appUrl}
                  tender={gateTender}
                  variant="outline"
                  cta="tender-summary"
                />
              </SummaryPreview>
            </div>
            <aside className="flex h-fit flex-col gap-4 rounded-xl bg-card p-6 shadow-md lg:sticky lg:top-24">
              <div className="flex flex-col gap-1">
                <p className="text-label-md text-muted-foreground">{tenderCopy.fields.deadline}</p>
                <DeadlineChip deadline={deadline} />
              </div>
              <div className="flex flex-col gap-2">
                <h2 className="text-title-md text-foreground">{tenderCopy.teaserTitle}</h2>
                <ul aria-label={accessibleLabels.teaserList} className="flex flex-col gap-2">
                  {tenderCopy.teaserItems.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-body-md text-foreground">
                      <Lock aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              {deadline.tone === "muted" && deadline.dateTime && (
                <p className="text-body-md text-warning-text">{tenderCopy.closedNote}</p>
              )}
              <GateButton
                label={tenderCopy.primary}
                appUrl={appUrl}
                tender={gateTender}
                size="lg"
                cta="tender-follow"
                className="hidden w-full lg:inline-flex"
              />
              <p className="text-caption text-muted-foreground">
                {appUrl ? tenderCopy.helperA : tenderCopy.helperB}
              </p>
            </aside>
            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] lg:hidden">
              <GateButton
                label={tenderCopy.primary}
                appUrl={appUrl}
                tender={gateTender}
                size="lg"
                cta="tender-follow-bar"
                className="w-full"
              />
            </div>
          </div>
        )}

        {view.kind === "not-found" && (
          <div className="flex flex-wrap items-center gap-4">
            <Button asChild>
              <Link href="/">{tenderCopy.notFoundSearch}</Link>
            </Button>
            {view.pncpUrl && <PncpLink href={view.pncpUrl} label={tenderCopy.pncpLink} />}
          </div>
        )}
      </Container>
      {tender && <SimilarTenders key={tender.id} tender={tender} />}
    </main>
  );
};
