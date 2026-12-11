import { ArrowRight, Check } from "lucide-react";
import type { CSSProperties } from "react";
import { Container } from "@/components/layout/container";
import { HeroSceneLoader } from "@/components/webgl/hero-scene-loader";
import { accessibleLabels } from "@/config/accessible-labels";
import { heroContent } from "@/config/home-content";
import { siteConfig } from "@/config/site";
import { isLaunched } from "@/lib/site-metadata";
import { cn } from "@/lib/utils";
import { CoverageMarquee } from "./coverage-marquee";
import { SearchVariantToggle } from "./search-variant-toggle";
import { TenderSearch } from "./tender-search";
import { AuthButton } from "@/components/auth/auth-button";

interface HeroProps {
  appUrl?: string | null;
}

const stagger = (order: number): CSSProperties => ({ animationDelay: `${120 + order * 110}ms` });
const NOTIFICATION_OFFSET = ["mr-10", "mr-0", "mr-6"] as const;

export const Hero = ({ appUrl = siteConfig.appUrl }: HeroProps) => {
  const lastLine = heroContent.titleLines.length - 1;
  return (
    <>
      <section
        id="busca-editais"
        aria-labelledby="hero-title"
        data-tone="dark"
        data-search-variant="a"
        className="relative isolate -mt-16 min-h-[min(100svh,980px)] overflow-hidden bg-mesh-dark pt-28 pb-16 text-snow md:pt-36 lg:pb-20"
      >
        <span aria-hidden="true" className="bg-grain absolute inset-0 -z-10" />
        <div
          aria-hidden="true"
          className="hero-map absolute inset-x-0 top-0 -z-10 h-[60vh] [mask-image:linear-gradient(to_bottom,#000_60%,transparent)] opacity-90 lg:inset-x-auto lg:top-24 lg:right-0 lg:h-[min(100svh,940px)] lg:w-[62%] lg:[mask-image:linear-gradient(to_right,transparent,#000_16%)] lg:opacity-100"
        >
          <HeroSceneLoader />
        </div>
        <div
          aria-hidden="true"
          className="hero-scrim absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(4_17_31/0.1)_0%,rgb(4_17_31/0.6)_30%,rgb(4_17_31/0.6)_55%,transparent_80%)] lg:bg-[linear-gradient(90deg,rgb(4_17_31/0.92)_0%,rgb(4_17_31/0.78)_40%,rgb(4_17_31/0.3)_62%,transparent_78%)]"
        />
        <Container className="grid grid-cols-4 gap-4 md:grid-cols-8 md:gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="col-span-4 md:col-span-8 lg:col-span-7">
            <p
              className="inline-flex animate-lift items-center gap-2 text-eyebrow text-luz-soft uppercase"
              style={stagger(0)}
            >
              <span aria-hidden="true" className="size-1.5 rounded-full bg-luz shadow-glow" />
              {heroContent.eyebrow}
            </p>
            <h1 id="hero-title" className="mt-6 font-display text-display-1 text-snow">
              {heroContent.titleLines.map((line, index) => (
                <span
                  key={line}
                  className={cn(
                    "block w-fit animate-lift text-balance md:whitespace-nowrap",
                    index === lastLine && "text-gradient-luz"
                  )}
                  style={stagger(index + 1)}
                >
                  {line}{" "}
                </span>
              ))}
            </h1>
            <p
              className="mt-6 max-w-[44ch] animate-lift text-body-xl text-pretty text-snow-muted"
              style={stagger(4)}
            >
              {heroContent.subtitle}
            </p>
            <div className="hero-search-band relative mt-10 max-w-[640px]">
              <div
                className="hero-search animate-lift rounded-2xl p-1.5 text-foreground md:p-3"
                style={stagger(5)}
              >
                <TenderSearch appUrl={appUrl} />
              </div>
            </div>
            <div
              className="hero-after-search mt-6 flex animate-lift flex-col gap-4 sm:flex-row sm:items-center sm:gap-6"
              style={stagger(6)}
            >
              <AuthButton
                cta="hero"
                variant="outline"
                className="h-12 w-full rounded-xl border-luz/40 bg-white/5 px-5 text-luz-soft hover:bg-luz/10 hover:text-luz-soft sm:w-auto"
              >
                {heroContent.trialCta}
                <ArrowRight aria-hidden="true" className="size-4" />
              </AuthButton>
              <ul
                aria-label={accessibleLabels.trialChecks}
                className="flex flex-col gap-2 sm:flex-row sm:gap-5"
              >
                {heroContent.trialChecks.map((check) => (
                  <li key={check} className="flex items-center gap-2 text-label-md text-snow-muted">
                    <Check aria-hidden="true" className="size-4 shrink-0 text-luz" />
                    {check}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div
            id="hero-results"
            className="hidden lg:relative lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:block"
          />
          <div
            data-hero-notifications
            aria-hidden="true"
            className="hidden lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:block lg:self-end"
          >
            <ul className="flex flex-col items-end gap-3">
              {heroContent.notifications.map((notification, index) => (
                <li
                  key={notification.label}
                  data-notify-cycle
                  style={{ animationDelay: `${index * 4}s` }}
                  className={cn(
                    "flex w-80 items-start gap-3 rounded-xl border border-ink-line bg-ink-900/90 p-4 shadow-elevated backdrop-blur",
                    NOTIFICATION_OFFSET[index]
                  )}
                >
                  <span className="relative mt-1.5 flex size-2 shrink-0">
                    <span className="absolute inset-0 animate-ping-soft rounded-full bg-sol" />
                    <span className="relative size-2 rounded-full bg-sol" />
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-caption font-semibold text-sol">
                      {notification.label}
                    </span>
                    <span className="text-label-md text-snow">{notification.title}</span>
                    <span className="text-caption text-snow-muted">{notification.meta}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Container>
        <CoverageMarquee />
      </section>
      {!isLaunched() && <SearchVariantToggle />}
    </>
  );
};
