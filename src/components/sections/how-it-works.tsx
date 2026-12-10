import { SectionWrapper } from "@/components/layout/section-wrapper";
import { accessibleLabels } from "@/config/accessible-labels";
import { howItWorksContent } from "@/config/home-content";

export const HowItWorks = () => (
  <SectionWrapper
    id="como-funciona"
    aria-labelledby="how-it-works-title"
    className="bg-surface-low"
  >
    <h2 id="how-it-works-title" className="text-headline-lg-mobile md:text-headline-lg">
      {howItWorksContent.title}
    </h2>
    <ol className="mt-8 grid gap-4 md:grid-cols-3">
      {howItWorksContent.steps.map((step) => (
        <li key={step.number} data-reveal className="flex gap-4 rounded-xl bg-card p-6 shadow-xs">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-display text-title-md text-primary-foreground tabular-nums"
          >
            {step.number}
          </span>
          <div>
            <h3 className="text-title-md text-foreground">
              <span className="sr-only">{`${accessibleLabels.stepPrefix} ${step.number}: `}</span>
              {step.title}
            </h3>
            <p className="mt-1 text-body-md text-muted-foreground">{step.description}</p>
          </div>
        </li>
      ))}
    </ol>
  </SectionWrapper>
);
