import { Container } from "@/components/layout/container";
import { heroContent, trialContent } from "@/config/home-content";
import { siteConfig } from "@/config/site";
import { HeroVisual } from "./hero-visual";
import { TrialButton } from "./trial-button";
import { TenderSearch } from "./tender-search";

interface HeroProps {
  appUrl?: string | null;
}

export const Hero = ({ appUrl = siteConfig.appUrl }: HeroProps) => (
  <section
    id="busca-editais"
    aria-labelledby="hero-title"
    className="pt-10 pb-12 md:pt-16 md:pb-16"
  >
    <Container className="max-w-[1200px] lg:grid lg:grid-cols-12 lg:items-start lg:gap-10">
      <div className="lg:col-span-7">
        <p className="animate-hero-enter text-label-sm tracking-wider text-primary uppercase">
          {heroContent.eyebrow}
        </p>
        <h1
          id="hero-title"
          className="mt-3 text-headline-xl-mobile text-foreground md:text-headline-xl"
        >
          {heroContent.title}
        </h1>
        <p className="mt-3 animate-hero-enter text-body-lg text-muted-foreground [animation-delay:160ms]">
          {heroContent.subtitle}
        </p>
        <div className="mt-8">
          <TenderSearch appUrl={appUrl} />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
          <TrialButton source="hero" variant="outline" className="px-4">
            {heroContent.secondaryCta}
          </TrialButton>
          <span className="text-caption text-muted-foreground">{trialContent.terms}</span>
          {appUrl && (
            <span className="text-body-md text-muted-foreground">
              {heroContent.accountPrompt}{" "}
              <a
                href={`${appUrl}/signup`}
                className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline"
              >
                {heroContent.accountLink}
              </a>
            </span>
          )}
        </div>
      </div>
      <div className="hidden lg:sticky lg:top-24 lg:col-span-5 lg:block">
        <HeroVisual />
      </div>
    </Container>
  </section>
);
