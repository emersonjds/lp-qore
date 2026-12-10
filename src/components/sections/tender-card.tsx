import { ChevronRight } from "lucide-react";
import { cardCopy } from "@/config/tender-search";
import {
  describeDeadline,
  formatTenderValue,
  type Deadline,
  type Tender,
} from "@/lib/tender-search";
import { staggerStyle } from "@/lib/stagger-style";
import { cn } from "@/lib/utils";

const TONE_CLASS: Record<Deadline["tone"], string> = {
  neutral: "bg-surface-low text-foreground",
  soon: "bg-surface-low font-semibold text-foreground",
  urgent: "border border-warning bg-warning-tint font-semibold text-warning-text",
  muted: "bg-surface-low text-muted-foreground",
};

const MAX_STAGGER = 5;

interface DeadlineChipProps {
  deadline: Deadline;
  className?: string;
}

export const DeadlineChip = ({ deadline, className }: DeadlineChipProps) => (
  <p
    data-deadline-tone={deadline.tone}
    className={cn(
      "inline-flex w-fit items-center rounded-full px-3 py-1 text-label-sm",
      TONE_CLASS[deadline.tone],
      className
    )}
  >
    {deadline.dateTime ? <time dateTime={deadline.dateTime}>{deadline.text}</time> : deadline.text}
  </p>
);

export const tenderHref = (id: string): string => `/edital/?id=${encodeURIComponent(id)}`;

interface TenderCardProps {
  tender: Tender;
  position: number;
  isFirstBatch: boolean;
}

export const TenderCard = ({ tender, position, isFirstBatch }: TenderCardProps) => (
  <li
    data-tender-card
    data-first-batch={isFirstBatch || undefined}
    style={staggerStyle(Math.min(position, MAX_STAGGER))}
  >
    <a
      href={tenderHref(tender.id)}
      data-tender-id={tender.id}
      className="flex min-h-11 flex-col gap-2 rounded-xl border border-border bg-card p-4 shadow-xs transition-transform hover:border-primary active:scale-[0.98]"
    >
      <h3 className="line-clamp-2 font-sans text-body-lg font-semibold text-foreground">
        {tender.object}
      </h3>
      <p className="text-body-md text-muted-foreground">
        {[tender.agency, tender.city].filter(Boolean).join(" · ")}
      </p>
      <p className="text-body-md text-foreground">
        <span className="sr-only">{`${cardCopy.valueLabel}: `}</span>
        {formatTenderValue(tender.value)}
      </p>
      <DeadlineChip deadline={describeDeadline(tender.closesAt)} />
      <span className="inline-flex items-center gap-1 text-label-md text-primary">
        {cardCopy.cta}
        <ChevronRight aria-hidden="true" className="size-4" />
      </span>
    </a>
  </li>
);
