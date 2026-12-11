import { SectionHeader } from "@/components/layout/section-header";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { accessibleLabels } from "@/config/accessible-labels";
import { howItWorksContent } from "@/config/home-content";
import { revealStyle } from "@/lib/stagger-style";
import { SearchFocusLink } from "./search-focus-link";

export const HowItWorks = () => (
  <SectionWrapper
    id="como-funciona"
    aria-labelledby="how-it-works-title"
    tone="light-2"
    className="section-deferred"
  >
    <SectionHeader
      id="how-it-works-title"
      align="center"
      eyebrow={howItWorksContent.eyebrow}
      title={howItWorksContent.title}
      lead={howItWorksContent.description}
    />
    <div className="relative mx-auto max-w-5xl">
      <span
        data-step-line-mobile
        aria-hidden="true"
        className="absolute top-7 bottom-7 left-7 w-0.5 -translate-x-1/2 bg-primary-tint md:hidden"
      >
        <span className="grow-y block size-full origin-top bg-primary" />
      </span>
      <span
        data-step-line
        aria-hidden="true"
        className="absolute top-7 right-[16.66%] left-[16.66%] hidden h-0.5 -translate-y-1/2 bg-primary-tint md:block"
      >
        <span className="grow-x block size-full origin-left bg-primary" />
      </span>
      <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
        {howItWorksContent.steps.map((step, index) => (
          <li
            key={step.number}
            style={revealStyle(index)}
            className="reveal flex gap-5 md:flex-col md:items-center md:text-center"
          >
            <span
              aria-hidden="true"
              className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary font-display text-title-md text-primary-foreground tabular-nums shadow-md ring-8 ring-primary-tint"
            >
              {step.number}
            </span>
            <div className="pt-3 md:pt-0">
              <h3 className="font-display text-headline-sm text-foreground">
                <span className="sr-only">{`${accessibleLabels.stepPrefix} ${step.number}: `}</span>
                {step.title}
              </h3>
              <p className="mt-2 max-w-[34ch] text-body-md text-muted-foreground md:mx-auto">
                {step.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
    <div className="mt-14 flex justify-center">
      <SearchFocusLink label={howItWorksContent.cta} cta="how-it-works" />
    </div>
  </SectionWrapper>
);
