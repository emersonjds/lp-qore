import { ArrowDown, Clock, GraduationCap, HeartPulse, House, Laptop, Sun } from "lucide-react";
import { SectionHeader } from "@/components/layout/section-header";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { buttonVariants } from "@/components/ui/button";
import { careersContent } from "@/config/careers";
import { cn } from "@/lib/utils";
import { JobBoard } from "./job-board";

const BENEFIT_ICONS = [House, Clock, HeartPulse, Laptop, GraduationCap, Sun] as const;
const { hero, mission, culture, howWeWork, benefits, process, board } = careersContent;

interface PrincipleListProps {
  title: string;
  items: readonly { title: string; text: string }[];
}

const PrincipleList = ({ title, items }: PrincipleListProps) => (
  <div>
    <h3 className="text-eyebrow text-primary uppercase">{title}</h3>
    <ul className="mt-5 flex flex-col gap-5">
      {items.map((item) => (
        <li key={item.title} className="border-l-2 border-primary-tint-strong pl-4">
          <p className="text-title-md text-foreground">{item.title}</p>
          <p className="mt-1 text-body-md text-muted-foreground">{item.text}</p>
        </li>
      ))}
    </ul>
  </div>
);

interface CompactProps {
  isCompact?: boolean;
}

export const ProcessSteps = ({ isCompact = false }: CompactProps) => (
  <ol
    aria-label={process.title}
    className={cn("grid gap-4", !isCompact && "md:grid-cols-5 md:gap-3")}
  >
    {process.steps.map((step, index) => (
      <li key={step.title} className={cn("flex gap-4", !isCompact && "md:flex-col md:gap-3")}>
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-label-md font-bold text-primary-foreground tabular-nums"
        >
          {index + 1}
        </span>
        <div>
          <h3 className="text-title-md text-foreground">{step.title}</h3>
          <p className="mt-1 text-body-md text-muted-foreground">{step.text}</p>
        </div>
      </li>
    ))}
  </ol>
);

export const BenefitGrid = ({ isCompact = false }: CompactProps) => (
  <ul
    aria-label={benefits.title}
    className={cn("grid gap-4 sm:grid-cols-2", !isCompact && "lg:grid-cols-3")}
  >
    {benefits.items.map((benefit, index) => {
      const Icon = BENEFIT_ICONS[index % BENEFIT_ICONS.length];
      return (
        <li
          key={benefit.title}
          className="flex items-start gap-4 rounded-xl border border-border/60 bg-card p-5 shadow-sm"
        >
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-tint text-primary"
          >
            <Icon className="size-5" />
          </span>
          <div>
            <p className="text-title-md text-foreground">{benefit.title}</p>
            <p className="mt-1 text-body-md text-muted-foreground">{benefit.text}</p>
          </div>
        </li>
      );
    })}
  </ul>
);

export const CareersOverview = () => (
  <>
    <SectionWrapper
      aria-labelledby="careers-title"
      tone="dark"
      className="pt-32 pb-20 md:pt-40 md:pb-28"
    >
      <div className="max-w-3xl">
        <p className="inline-flex items-center gap-2 text-eyebrow text-luz-soft uppercase">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-luz" />
          {hero.eyebrow}
        </p>
        <h1 id="careers-title" className="mt-4 text-display-2 text-snow">
          {hero.title}
        </h1>
        <p className="mt-6 text-body-xl text-snow-muted">{hero.lead}</p>
        <a href={`#${board.id}`} className={buttonVariants({ size: "lg", className: "mt-8" })}>
          {hero.cta}
          <ArrowDown aria-hidden="true" />
        </a>
      </div>
    </SectionWrapper>

    <SectionWrapper aria-labelledby="careers-mission-title" tone="light">
      <SectionHeader
        id="careers-mission-title"
        eyebrow={mission.eyebrow}
        title={mission.title}
        lead={mission.text}
        className="max-w-3xl"
      />
      <div className="grid gap-12 md:grid-cols-2 lg:gap-16">
        <PrincipleList title={culture.title} items={culture.items} />
        <PrincipleList title={howWeWork.title} items={howWeWork.items} />
      </div>
    </SectionWrapper>

    <SectionWrapper aria-labelledby="careers-benefits-title" className="bg-surface-low">
      <SectionHeader
        id="careers-benefits-title"
        eyebrow={benefits.eyebrow}
        title={benefits.title}
      />
      <BenefitGrid />
      <h2
        id="careers-process-title"
        className="mt-20 mb-8 text-headline-lg-mobile md:text-headline-lg"
      >
        {process.title}
      </h2>
      <ProcessSteps />
    </SectionWrapper>

    <SectionWrapper id={board.id} aria-labelledby="careers-board-title" tone="light">
      <SectionHeader id="careers-board-title" eyebrow={board.eyebrow} title={board.title} />
      <JobBoard />
    </SectionWrapper>
  </>
);
