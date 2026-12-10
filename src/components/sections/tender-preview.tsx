"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { ChevronLeft, ExternalLink, Lock } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { accessibleLabels } from "@/config/accessible-labels";
import { tenderCopy } from "@/config/tender-search";
import { lastSearchHref, readTender, saveTender } from "@/lib/search-session";
import {
  buildPncpUrl,
  describeDeadline,
  fetchTender,
  formatTenderValue,
  type Tender,
} from "@/lib/tender-search";
import { GateButton } from "./gate-button";
import { DeadlineChip } from "./tender-card";

type View =
  | { kind: "loading" }
  | { kind: "found"; tender: Tender }
  | { kind: "not-found"; pncpUrl: string | null }
  | { kind: "error" };

interface TenderPreviewProps {
  appUrl: string | null;
}

const readId = (): string => new URLSearchParams(window.location.search).get("id") ?? "";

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
  <div aria-hidden="true" className="mt-4 flex flex-col gap-4">
    <div className="h-10 w-3/4 rounded-md bg-surface-low" />
    <div className="h-32 rounded-xl bg-surface-low" />
    <div className="h-12 w-full rounded-md bg-surface-low lg:w-64" />
  </div>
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

  return (
    <main
      id="conteudo"
      tabIndex={-1}
      aria-busy={view.kind === "loading"}
      className="pb-32 lg:pb-16"
    >
      <Container className="max-w-[1040px] py-6 md:py-10">
        <nav>
          <a
            href={backHref}
            onClick={goBack}
            className="inline-flex min-h-11 items-center gap-1 text-label-md text-primary"
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
            {tenderCopy.back}
          </a>
        </nav>
        <p aria-live="polite" className="sr-only">
          {view.kind === "loading" ? tenderCopy.loadingLive : ""}
        </p>

        {view.kind === "loading" && <LoadingSkeleton />}

        {tender && deadline && (
          <div data-tender-details className="mt-4 grid gap-8 lg:grid-cols-[1fr_340px]">
            <div className="flex flex-col gap-6">
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="text-headline-lg-mobile text-foreground md:text-headline-lg"
              >
                {tender.object}
              </h1>
              <dl className="grid gap-4 sm:grid-cols-2">
                {[
                  [tenderCopy.fields.agency, tender.agency],
                  [tenderCopy.fields.city, tender.city],
                  [tenderCopy.fields.modality, tender.modality],
                  [tenderCopy.fields.value, formatTenderValue(tender.value)],
                ]
                  .filter(([, detail]) => detail)
                  .map(([label, detail]) => (
                    <div key={label} className="flex flex-col gap-1">
                      <dt className="text-label-md text-muted-foreground">{label}</dt>
                      <dd className="text-body-lg text-foreground">{detail}</dd>
                    </div>
                  ))}
              </dl>
              <PncpLink href={tender.pncpUrl} label={tenderCopy.pncpLink} />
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
          <div className="mt-4 flex flex-col items-start gap-4">
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-headline-lg-mobile text-foreground md:text-headline-lg"
            >
              {tenderCopy.notFoundTitle}
            </h1>
            <p className="text-body-lg text-muted-foreground">{tenderCopy.notFoundBody}</p>
            <div className="flex flex-wrap items-center gap-4">
              <Button asChild>
                <Link href="/">{tenderCopy.notFoundSearch}</Link>
              </Button>
              {view.pncpUrl && <PncpLink href={view.pncpUrl} label={tenderCopy.pncpLink} />}
            </div>
          </div>
        )}

        {view.kind === "error" && (
          <div className="mt-4 flex flex-col items-start gap-4">
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-headline-lg-mobile text-foreground md:text-headline-lg"
            >
              {tenderCopy.errorTitle}
            </h1>
            <Button type="button" onClick={() => void load()}>
              {tenderCopy.retry}
            </Button>
          </div>
        )}
      </Container>
    </main>
  );
};
