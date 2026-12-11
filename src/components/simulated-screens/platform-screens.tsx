import type { ReactNode } from "react";
import { CountUp } from "@/components/motion/count-up";
import {
  calendarScreen,
  checklistScreen,
  proposalScreen,
  radarScreen,
  summaryScreen,
  teamScreen,
} from "@/config/simulated-screens";
import { staggerStyle } from "@/lib/stagger-style";
import { cn } from "@/lib/utils";
import type { FeatureScreenId } from "@/types";
import { SimulatedWindow } from "./simulated-window";

interface ScreenProps {
  label: string;
  className?: string;
}

const ScreenHeading = ({ title, aside }: { title: string; aside?: ReactNode }) => (
  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
    <p className="font-display text-headline-sm text-foreground">{title}</p>
    {aside}
  </div>
);

const chipClass = "shrink-0 rounded-full px-2.5 py-0.5 text-label-sm";
const STRONG_MATCH = 85;

const RadarScreen = ({ label, className }: ScreenProps) => (
  <SimulatedWindow title={radarScreen.windowTitle} label={label} className={className}>
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <ScreenHeading
        title={radarScreen.title}
        aside={<span className="text-caption text-muted-foreground">{radarScreen.updatedAt}</span>}
      />
      <ul className="flex flex-col gap-3">
        {radarScreen.rows.map((row, index) => {
          const isStrongMatch = Number(row.match) >= STRONG_MATCH;
          return (
            <li
              key={row.agency}
              data-screen-row
              style={staggerStyle(index)}
              className={cn(
                "rounded-lg border-l-4 p-3",
                isStrongMatch
                  ? "border-primary bg-primary-tint/40"
                  : "border-transparent bg-surface-low"
              )}
            >
              <p className="flex items-start justify-between gap-2 text-label-md text-foreground">
                <span className="min-w-0">
                  <span className="block text-caption text-muted-foreground">{row.modality}</span>
                  {row.agency}
                </span>
                <span
                  className={cn(
                    chipClass,
                    "font-semibold",
                    isStrongMatch
                      ? "bg-primary text-primary-foreground"
                      : "bg-primary-tint text-primary"
                  )}
                >
                  {radarScreen.matchLabel} <CountUp value={row.match} />
                </span>
              </p>
              <p className="mt-1 text-caption text-muted-foreground">{row.object}</p>
              <p className="mt-2 flex flex-wrap items-center justify-between gap-2 text-caption text-foreground">
                <span className="font-semibold">{row.value}</span>
                <span className={cn(chipClass, "bg-sol-tint font-semibold text-sol-text")}>
                  {row.deadline}
                </span>
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  </SimulatedWindow>
);

const SummaryScreen = ({ label, className }: ScreenProps) => (
  <SimulatedWindow title={summaryScreen.windowTitle} label={label} className={className}>
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <ScreenHeading
        title={summaryScreen.title}
        aside={
          <span className={cn(chipClass, "bg-primary-fixed text-primary-deep")}>
            {summaryScreen.aiLabel}
          </span>
        }
      />
      <p className="flex flex-wrap gap-x-3 text-caption text-muted-foreground">
        <span>{summaryScreen.source}</span>
        <time dateTime={summaryScreen.generatedOnIso}>{summaryScreen.generatedOn}</time>
      </p>
      <ul className="grid gap-3 @2xl:grid-cols-3">
        {summaryScreen.clauses.map((clause, index) => (
          <li
            key={clause.label}
            data-screen-row
            style={staggerStyle(index)}
            className="rounded-md bg-surface-low p-3"
          >
            <p className="mb-1 flex items-center justify-between gap-2">
              <span className="text-label-sm text-primary">{clause.label}</span>
              <span className="rounded-sm bg-card px-2 py-0.5 text-caption text-primary">
                {clause.page}
              </span>
            </p>
            <p className="text-caption text-muted-foreground">{clause.text}</p>
          </li>
        ))}
      </ul>
    </div>
  </SimulatedWindow>
);

const statusTone = {
  ok: "bg-primary-tint text-primary",
  expiring: "bg-warning-tint text-warning-text",
  missing: "bg-destructive-tint text-destructive-text",
} as const;

const ChecklistScreen = ({ label, className }: ScreenProps) => (
  <SimulatedWindow title={checklistScreen.windowTitle} label={label} className={className}>
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <ScreenHeading title={checklistScreen.title} />
      <ul className="flex flex-col gap-2">
        {checklistScreen.items.map((item, index) => (
          <li
            key={item.document}
            data-screen-row
            style={staggerStyle(index)}
            className="flex items-center justify-between gap-3 rounded-md bg-surface-low p-3"
          >
            <span className="text-caption text-foreground">
              {item.document} <span className="text-muted-foreground">({item.page})</span>
            </span>
            <span className={cn(chipClass, statusTone[item.status])}>
              {checklistScreen.statusLabels[item.status]}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-caption text-muted-foreground">{checklistScreen.note}</p>
    </div>
  </SimulatedWindow>
);

const CalendarScreen = ({ label, className }: ScreenProps) => (
  <SimulatedWindow title={calendarScreen.windowTitle} label={label} className={className}>
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <ScreenHeading title={calendarScreen.title} />
      <ol className="grid gap-3 @2xl:grid-cols-4">
        {calendarScreen.milestones.map((milestone, index) => (
          <li
            key={milestone.step}
            data-screen-row
            style={staggerStyle(index)}
            className={cn(
              "flex flex-col rounded-md p-3",
              index === calendarScreen.alertIndex ? "bg-warning-tint" : "bg-surface-low"
            )}
          >
            <span className="text-label-sm text-foreground">{milestone.step}</span>
            <span className="my-1 font-display text-headline-sm text-primary">
              {milestone.date}
            </span>
            <span className="text-caption text-muted-foreground">{milestone.note}</span>
          </li>
        ))}
      </ol>
    </div>
  </SimulatedWindow>
);

const ProposalScreen = ({ label, className }: ScreenProps) => (
  <SimulatedWindow title={proposalScreen.windowTitle} label={label} className={className}>
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <ScreenHeading
        title={proposalScreen.title}
        aside={
          <span className="text-caption text-muted-foreground">{proposalScreen.progress}</span>
        }
      />
      <ul className="flex flex-col gap-2">
        {proposalScreen.files.map((file, index) => (
          <li
            key={file.name}
            data-screen-row
            style={staggerStyle(index)}
            className="flex items-center justify-between gap-3 rounded-md bg-surface-low p-3"
          >
            <span className="text-caption text-foreground">{file.name}</span>
            <span
              className={cn(
                chipClass,
                index === proposalScreen.files.length - 1
                  ? "bg-warning-tint text-warning-text"
                  : "bg-primary-tint text-primary"
              )}
            >
              {file.status}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-caption text-muted-foreground">{proposalScreen.reviewNote}</p>
    </div>
  </SimulatedWindow>
);

const TeamScreen = ({ label, className }: ScreenProps) => (
  <SimulatedWindow title={teamScreen.windowTitle} label={label} className={className}>
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <ScreenHeading
        title={teamScreen.title}
        aside={<span className="text-caption text-primary">{teamScreen.invite}</span>}
      />
      <ul className="grid grid-cols-3 gap-2">
        {teamScreen.kpis.map((kpi) => (
          <li key={kpi.label} className="rounded-md bg-surface-low p-3">
            <CountUp value={kpi.value} className="font-display text-headline-sm text-foreground" />
            <span className="block text-caption text-muted-foreground">{kpi.label}</span>
          </li>
        ))}
      </ul>
      <ul className="flex flex-col gap-2">
        {teamScreen.members.map((member, index) => (
          <li
            key={member.name}
            data-screen-row
            style={staggerStyle(index)}
            className="flex items-center gap-3 rounded-md bg-surface-low p-3"
          >
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-label-sm text-primary-foreground"
            >
              {member.initials}
            </span>
            <span className="min-w-0 flex-1 text-caption text-foreground">
              {member.name} · {member.role}
            </span>
            <span className="text-caption text-muted-foreground">{member.deadlines}</span>
          </li>
        ))}
      </ul>
    </div>
  </SimulatedWindow>
);

export const featureScreens: Record<FeatureScreenId, (props: ScreenProps) => ReactNode> = {
  radar: RadarScreen,
  resumo: SummaryScreen,
  checklist: ChecklistScreen,
  prazos: CalendarScreen,
  proposta: ProposalScreen,
  equipe: TeamScreen,
};
