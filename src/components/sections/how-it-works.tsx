import { SectionWrapper } from "@/components/layout/section-wrapper";
import { accessibleLabels } from "@/config/accessible-labels";
import { howItWorksContent } from "@/config/home-content";
import { revealStyle } from "@/lib/stagger-style";
import { SearchFocusLink } from "./search-focus-link";

export const HowItWorks = () => (
  <SectionWrapper
    id="como-funciona"
    aria-labelledby="how-it-works-title"
    className="section-deferred bg-surface-low"
  >
    <div data-reveal className="reveal max-w-3xl">
      <p className="text-label-sm tracking-wider text-primary uppercase">
        {howItWorksContent.eyebrow}
      </p>
      <h2 id="how-it-works-title" className="mt-2 text-headline-lg-mobile md:text-headline-lg">
        {howItWorksContent.title}
      </h2>
      <p className="mt-2 text-body-lg text-muted-foreground">{howItWorksContent.description}</p>
    </div>
    <div className="relative mt-10">
      <span
        data-step-line
        aria-hidden="true"
        className="absolute top-5 bottom-5 left-5 w-0.5 bg-surface-container md:top-5 md:right-[16%] md:bottom-auto md:left-[16%] md:h-0.5 md:w-auto"
      >
        <span className="grow-x block size-full origin-top bg-primary md:origin-left" />
      </span>
      <ol className="relative grid gap-8 md:grid-cols-3 md:gap-6">
        {howItWorksContent.steps.map((step, index) => (
          <li
            key={step.number}
            data-reveal
            style={revealStyle(index)}
            className="reveal flex gap-4 md:flex-col md:items-center md:text-center"
          >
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
              {step.why && <p className="mt-1 text-caption text-muted-foreground">{step.why}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
    <div className="mt-10">
      <SearchFocusLink label={howItWorksContent.cta} cta="how-it-works" />
    </div>
  </SectionWrapper>
);
