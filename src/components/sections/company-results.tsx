"use client";

import type { MouseEvent, RefObject } from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { accessibleLabels } from "@/config/accessible-labels";
import { cnpjCopy, cnpjGateCopy, resultsCopy } from "@/config/tender-search";
import { formatCnpj } from "@/lib/cnpj";
import type { Company } from "@/lib/cnpj-preview";
import type { FailureReason, Tender } from "@/lib/tender-search";
import { GateButton } from "./gate-button";
import { TenderCard } from "./tender-card";

export type CompanyStage =
  | { kind: "loading" }
  | { kind: "results"; tenders: Tender[]; lockedCount: number }
  | { kind: "empty" }
  | { kind: "no-terms" }
  | { kind: "inactive" }
  | { kind: "error"; reason: FailureReason };

interface CompanyResultsProps {
  company: Company;
  stage: CompanyStage;
  appUrl: string | null;
  isSlow: boolean;
  listRef: RefObject<HTMLOListElement | null>;
  onRefine: () => void;
  onRetry: () => void;
  onSearchByProduct: () => void;
  onOpenTender: (event: MouseEvent<HTMLOListElement>) => void;
}

export const SkeletonCards = ({ count }: { count: number }) => (
  <ul aria-hidden="true" className="flex flex-col gap-3">
    {Array.from({ length: count }, (_, index) => (
      <li key={index} className="h-44 rounded-xl bg-surface-low" data-skeleton />
    ))}
  </ul>
);

export const PncpPortalLink = () => (
  <a
    href={resultsCopy.pncpPortalUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex min-h-11 items-center gap-2 text-label-md text-primary underline underline-offset-4"
  >
    {resultsCopy.pncpPortal}
    <span className="sr-only">{` (${accessibleLabels.newTab})`}</span>
    <ExternalLink aria-hidden="true" className="size-4" />
  </a>
);

const statusText = (status: Company["status"]): string =>
  cnpjCopy.statusLabel(status === "ATIVA" ? cnpjCopy.statusActive : cnpjCopy.statusLabels[status]);

const placeText = ({ city, uf }: Company): string => [city, uf].filter(Boolean).join("/");

const CompanyCard = ({ company }: { company: Company }) => {
  const details = [company.size && cnpjCopy.sizeLabels[company.size], placeText(company)]
    .filter(Boolean)
    .join(" · ");
  return (
    <section
      aria-label={accessibleLabels.company}
      className="flex flex-col gap-1 rounded-xl border border-border bg-card p-4 break-words"
    >
      <p className="text-body-lg font-semibold text-foreground">{company.name}</p>
      <p className="text-body-md text-foreground tabular-nums">{formatCnpj(company.cnpj)}</p>
      {company.activity && (
        <p className="line-clamp-2 text-body-md text-muted-foreground">{company.activity}</p>
      )}
      {details && <p className="text-body-md text-muted-foreground">{details}</p>}
      <p className="mt-2 w-fit rounded-full bg-surface-low px-3 py-1 text-label-sm text-foreground">
        {statusText(company.status)}
      </p>
    </section>
  );
};

export const CompanyResults = ({
  company,
  stage,
  appUrl,
  isSlow,
  listRef,
  onRefine,
  onRetry,
  onSearchByProduct,
  onOpenTender,
}: CompanyResultsProps) => {
  const gateCompany = { value: company.cnpj, name: company.name };
  const gateLabel = appUrl ? cnpjGateCopy.a.submit : cnpjGateCopy.b.submit;
  const searchByProduct = (
    <Button type="button" variant="outline" onClick={onSearchByProduct}>
      {cnpjCopy.searchByProduct}
    </Button>
  );

  return (
    <div className="flex flex-col gap-4">
      {stage.kind === "results" && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 tabIndex={-1} className="text-title-md break-words text-foreground">
            {cnpjCopy.resultCount(company.name, stage.tenders.length)}
          </h2>
          <Button type="button" variant="ghost" size="sm" onClick={onRefine}>
            {resultsCopy.refine}
          </Button>
        </div>
      )}
      <CompanyCard company={company} />
      <p className="text-caption text-muted-foreground">{cnpjCopy.source}</p>
      {(stage.kind === "results" || stage.kind === "loading") && (
        <p className="text-body-md text-muted-foreground">{cnpjCopy.disclaimer}</p>
      )}

      {stage.kind === "loading" && (
        <div className="flex flex-col gap-3">
          <SkeletonCards count={3} />
          {isSlow && <p className="text-body-md text-muted-foreground">{cnpjCopy.slow}</p>}
        </div>
      )}

      {stage.kind === "results" && (
        <>
          <ol
            ref={listRef}
            aria-label={accessibleLabels.searchResults}
            onClick={onOpenTender}
            className="flex flex-col gap-3"
          >
            {stage.tenders.map((tender, index) => (
              <TenderCard key={tender.id} tender={tender} position={index} isFirstBatch />
            ))}
          </ol>
          {stage.lockedCount > 0 ? (
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface-low p-4">
              <p className="text-body-md font-semibold text-foreground">
                {cnpjCopy.lockedCount(stage.lockedCount)}
              </p>
              <p className="text-body-md text-muted-foreground">{cnpjCopy.lockedHint}</p>
              <span aria-hidden="true" className="block h-4 w-full rounded bg-border blur-[2px]" />
              <span aria-hidden="true" className="block h-4 w-3/4 rounded bg-border blur-[2px]" />
              <GateButton
                label={gateLabel}
                appUrl={appUrl}
                cnpj={gateCompany}
                size="lg"
                cta="cnpj-locked"
                className="h-auto min-h-12 w-full py-3 whitespace-normal"
              />
            </div>
          ) : (
            <div className="flex flex-col items-start gap-3">
              <p className="text-body-md text-muted-foreground">{cnpjCopy.resultsFooter}</p>
              <GateButton label={gateLabel} appUrl={appUrl} cnpj={gateCompany} variant="outline" />
            </div>
          )}
        </>
      )}

      {stage.kind === "empty" && (
        <div className="flex flex-col items-start gap-3">
          <h2 className="text-title-md text-foreground">{cnpjCopy.emptyTitle}</h2>
          <p className="text-body-md text-muted-foreground">{cnpjCopy.emptyHint}</p>
          <GateButton
            label={cnpjCopy.emptyCta}
            appUrl={appUrl}
            cnpj={gateCompany}
            className="h-auto min-h-11 whitespace-normal"
          />
        </div>
      )}

      {stage.kind === "no-terms" && (
        <div className="flex flex-col items-start gap-3">
          <p className="text-title-md text-foreground">{cnpjCopy.noTermsTitle}</p>
          <p className="text-body-md text-muted-foreground">{cnpjCopy.noTermsHint}</p>
          {searchByProduct}
        </div>
      )}

      {stage.kind === "inactive" && (
        <div className="flex flex-col items-start gap-3">
          <p className="text-title-md text-foreground">{cnpjCopy.inactiveTitle}</p>
          <p className="text-body-md text-muted-foreground">{cnpjCopy.inactiveHint}</p>
        </div>
      )}

      {stage.kind === "error" && (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p className="text-title-md text-foreground">
            {stage.reason === "offline" ? resultsCopy.offline : cnpjCopy.pncpErrorTitle}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" onClick={onRetry}>
              {cnpjCopy.retry}
            </Button>
            <PncpPortalLink />
          </div>
        </div>
      )}
    </div>
  );
};
