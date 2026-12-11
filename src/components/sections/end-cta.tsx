import { Check } from "lucide-react";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { endCtaContent } from "@/config/home-content";
import { SearchFocusLink } from "./search-focus-link";
import { TrialForm } from "./trial-form";

export const EndCta = () => (
  <SectionWrapper
    id="licenca-de-teste"
    aria-labelledby="end-cta-title"
    className="section-deferred"
  >
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      <div data-reveal className="reveal flex flex-col items-start gap-4 lg:col-span-5">
        <h2 id="end-cta-title" className="text-headline-lg-mobile md:text-headline-lg">
          {endCtaContent.title}
        </h2>
        <p className="text-body-lg text-muted-foreground">{endCtaContent.body}</p>
        <ul className="flex flex-col gap-2">
          {endCtaContent.reasons.map((reason) => (
            <li key={reason} className="flex items-start gap-2 text-body-md text-foreground">
              <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
              {reason}
            </li>
          ))}
        </ul>
        <p className="text-caption text-muted-foreground">{endCtaContent.note}</p>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-body-md text-muted-foreground">{endCtaContent.searchPrompt}</span>
          <SearchFocusLink label={endCtaContent.searchLabel} variant="outline" cta="end-search" />
        </div>
      </div>
      <div className="rounded-xl bg-card p-6 shadow-md md:p-8 lg:col-span-7">
        <TrialForm source="end" />
      </div>
    </div>
  </SectionWrapper>
);
