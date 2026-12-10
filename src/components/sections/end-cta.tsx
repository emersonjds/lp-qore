import { SectionWrapper } from "@/components/layout/section-wrapper";
import { Button } from "@/components/ui/button";
import { endCtaContent } from "@/config/home-content";
import { siteConfig } from "@/config/site";
import { GateButton } from "./gate-button";
import { SearchFocusLink } from "./search-focus-link";

interface EndCtaProps {
  appUrl?: string | null;
}

export const EndCta = ({ appUrl = siteConfig.appUrl }: EndCtaProps) => (
  <SectionWrapper id="comecar" aria-labelledby="end-cta-title">
    <div className="flex flex-col items-start gap-4 rounded-xl bg-card p-6 shadow-md md:p-10">
      <h2 id="end-cta-title" className="text-headline-lg-mobile md:text-headline-lg">
        {endCtaContent.title}
      </h2>
      <p className="text-body-lg text-muted-foreground">{endCtaContent.body}</p>
      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
        <SearchFocusLink label={endCtaContent.primary} />
        {appUrl ? (
          <Button asChild size="lg" variant="outline">
            <a href={`${appUrl}/signup`} data-cta="end-secondary">
              {endCtaContent.secondaryA}
            </a>
          </Button>
        ) : (
          <GateButton
            label={endCtaContent.secondaryB}
            appUrl={null}
            size="lg"
            variant="outline"
            cta="end-secondary"
          />
        )}
      </div>
    </div>
  </SectionWrapper>
);
