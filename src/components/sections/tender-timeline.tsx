import { tenderCopy } from "@/config/tender-search";
import {
  formatTenderDate,
  tenderDateTime,
  tenderTimestamp,
  type Tender,
} from "@/lib/tender-search";
import { cn } from "@/lib/utils";

interface TenderTimelineProps {
  tender: Tender;
  now?: Date;
}

interface Milestone {
  label: string;
  date: string;
}

const MIN_MILESTONES = 2;

export const TenderTimeline = ({ tender, now = new Date() }: TenderTimelineProps) => {
  const candidates: [string, string | null | undefined][] = [
    [tenderCopy.timeline.published, tender.publishedAt],
    [tenderCopy.timeline.opens, tender.opensAt],
    [tenderCopy.timeline.closes, tender.closesAt],
  ];
  const milestones = candidates.flatMap(([label, date]): Milestone[] =>
    date && !Number.isNaN(tenderTimestamp(date)) ? [{ label, date }] : []
  );
  if (milestones.length < MIN_MILESTONES) return null;

  const todayIndex = milestones.filter(
    (milestone) => tenderTimestamp(milestone.date) <= now.getTime()
  ).length;
  const items: (Milestone | null)[] = [
    ...milestones.slice(0, todayIndex),
    null,
    ...milestones.slice(todayIndex),
  ];

  return (
    <ol
      aria-label={tenderCopy.timeline.label}
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-xs md:flex-row md:items-start md:gap-0"
    >
      {items.map((item, index) => {
        const isPast = index < todayIndex;
        return (
          <li
            key={item?.label ?? "today"}
            className="relative flex items-center gap-3 md:flex-1 md:flex-col md:items-start md:gap-2"
          >
            {index < items.length - 1 && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-4 left-[7px] h-[calc(100%+1rem)] w-0.5 md:top-[7px] md:left-4 md:h-0.5 md:w-full",
                  isPast ? "bg-primary" : "bg-border"
                )}
              />
            )}
            <span
              aria-hidden="true"
              className={cn(
                "relative size-4 shrink-0 rounded-full border-2",
                item === null
                  ? "border-primary bg-primary ring-4 ring-primary/20"
                  : isPast
                    ? "border-primary bg-primary"
                    : "border-border bg-card"
              )}
            />
            {item === null ? (
              <span className="text-label-md text-primary">{tenderCopy.timeline.today}</span>
            ) : (
              <span className="flex flex-col">
                <span className="text-label-md text-muted-foreground">{item.label}</span>
                <time
                  dateTime={tenderDateTime(item.date)}
                  className="text-body-md text-foreground tabular-nums"
                >
                  {formatTenderDate(item.date)}
                </time>
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
};
