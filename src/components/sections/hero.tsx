import { ArrowRight, Check } from "lucide-react";
import type { CSSProperties } from "react";
import { Container } from "@/components/layout/container";
import { HeroSceneLoader } from "@/components/webgl/hero-scene-loader";
import { accessibleLabels } from "@/config/accessible-labels";
import { heroContent } from "@/config/home-content";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { CoverageMarquee } from "./coverage-marquee";
import { TenderSearch } from "./tender-search";
import { TrialButton } from "./trial-button";

interface HeroProps {
  appUrl?: string | null;
}

const stagger = (order: number): CSSProperties => ({ animationDelay: `${120 + order * 110}ms` });
const NOTIFICATION_OFFSET = ["mr-10", "mr-0", "mr-6"] as const;

export const Hero = ({ appUrl = siteConfig.appUrl }: HeroProps) => {
  const lastLine = heroContent.titleLines.length - 1;
  return (
    <section
      id="busca-editais"
      aria-labelledby="hero-title"
      data-tone="dark"
      className="relative isolate -mt-16 min-h-[min(100svh,980px)] overflow-hidden bg-mesh-dark pt-28 pb-16 text-snow md:pt-36 lg:pb-20"
    >
      <span aria-hidden="true" className="bg-grain absolute inset-0 -z-10" />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[55vh] [mask-image:linear-gradient(to_bottom,#000_55%,transparent)] opacity-60 lg:inset-x-auto lg:right-[-8%] lg:h-[min(100svh,980px)] lg:w-[68%] lg:[mask-image:linear-gradient(to_right,transparent,#000_30%)] lg:opacity-100"
      >
        <HeroSceneLoader />
      </div>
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
                  "block w-fit animate-lift md:whitespace-nowrap",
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
          <div
            className="mt-10 max-w-[640px] animate-lift rounded-2xl bg-card p-1.5 text-foreground shadow-elevated ring-1 ring-white/10 md:p-3"
            style={stagger(5)}
          >
            <TenderSearch appUrl={appUrl} />
          </div>
          <div
            className="mt-6 flex animate-lift flex-col gap-4 sm:flex-row sm:items-center sm:gap-6"
            style={stagger(6)}
          >
            <TrialButton
              source="hero"
              variant="outline"
              className="h-12 w-full rounded-xl border-luz/40 bg-white/5 px-5 text-luz-soft hover:bg-luz/10 hover:text-luz-soft sm:w-auto"
            >
              {heroContent.trialCta}
              <ArrowRight aria-hidden="true" className="size-4" />
            </TrialButton>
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
          data-hero-notifications
          aria-hidden="true"
          className="hidden lg:col-span-5 lg:block lg:self-end"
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
                  <span className="text-caption font-semibold text-sol">{notification.label}</span>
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
  );
};
