import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { buttonVariants } from "@/components/ui/button";
import { careersContent } from "@/config/careers";
import { CAREERS_HREF } from "@/config/navigation";
import { areaLabel, modelLabel } from "@/lib/careers";
import type { JobOpening } from "@/types";
import { ApplicationForm } from "./application-form";
import { BenefitGrid, ProcessSteps } from "./careers";

const { detail, form } = careersContent;
const FORM_ID = "candidatura";

interface JobDetailProps {
  opening: JobOpening;
}

const DetailBlock = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="border-t border-border pt-8">
    <h2 className="text-headline-lg-mobile text-foreground">{title}</h2>
    <div className="mt-5">{children}</div>
  </section>
);

const BulletList = ({ items }: { items: readonly string[] }) => (
  <ul className="flex flex-col gap-3">
    {items.map((item) => (
      <li key={item} className="flex gap-3 text-body-md text-foreground">
        <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />
        {item}
      </li>
    ))}
  </ul>
);

export const JobDetail = ({ opening }: JobDetailProps) => (
  <SectionWrapper aria-labelledby="job-title" className="pt-24 md:pt-32">
    <a
      href={CAREERS_HREF}
      className="inline-flex min-h-11 items-center gap-2 text-label-md font-medium text-primary"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      {detail.back}
    </a>
    <div className="mt-4 max-w-3xl">
      <p className="text-eyebrow text-primary uppercase">{areaLabel(opening.area)}</p>
      <h1 id="job-title" className="mt-3 text-headline-xl-mobile md:text-headline-xl">
        {opening.title}
      </h1>
      <ul aria-label={detail.factsLabel} className="mt-5 flex flex-wrap gap-2">
        {[opening.level, modelLabel(opening.model), opening.contract].map((fact) => (
          <li
            key={fact}
            className="rounded-full bg-surface-low px-3 py-1.5 text-label-md text-foreground"
          >
            {fact}
          </li>
        ))}
      </ul>
      <p className="mt-5 text-body-lg text-muted-foreground">{opening.summary}</p>
      <a href={`#${FORM_ID}`} className={buttonVariants({ size: "lg", className: "mt-8" })}>
        {detail.apply}
        <ArrowRight aria-hidden="true" />
      </a>
    </div>

    <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-16">
      <div className="flex min-w-0 flex-col gap-10 lg:col-span-7">
        <DetailBlock title={detail.aboutTitle}>
          <p className="text-body-lg text-foreground">{opening.about}</p>
        </DetailBlock>
        <DetailBlock title={detail.responsibilitiesTitle}>
          <BulletList items={opening.responsibilities} />
        </DetailBlock>
        <DetailBlock title={detail.requirementsTitle}>
          <BulletList items={opening.requirements} />
        </DetailBlock>
        <DetailBlock title={detail.niceToHaveTitle}>
          <BulletList items={opening.niceToHave} />
        </DetailBlock>
        <DetailBlock title={detail.offerTitle}>
          <BenefitGrid isCompact />
        </DetailBlock>
        <DetailBlock title={detail.processTitle}>
          <ProcessSteps isCompact />
        </DetailBlock>
      </div>
      <aside
        id={FORM_ID}
        aria-labelledby="application-title"
        className="min-w-0 scroll-mt-24 self-start rounded-xl bg-card p-6 shadow-md sm:p-8 lg:sticky lg:top-24 lg:col-span-5"
      >
        <h2 id="application-title" className="text-headline-lg-mobile text-foreground">
          {form.title}
        </h2>
        <p className="mt-2 mb-6 text-body-md text-muted-foreground">{form.lead}</p>
        <ApplicationForm vaga={opening.slug} />
      </aside>
    </div>
  </SectionWrapper>
);
