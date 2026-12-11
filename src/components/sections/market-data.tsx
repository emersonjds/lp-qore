import { CountUp } from "@/components/motion/count-up";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import { WordsReveal } from "@/components/motion/words-reveal";
import { SectionHeader } from "@/components/layout/section-header";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { marketContent, marketStats } from "@/config/market-data";
import { cn } from "@/lib/utils";
import { SearchFocusLink } from "./search-focus-link";

export const MarketData = () => (
  <SectionWrapper
    id="mercado"
    aria-labelledby="market-title"
    tone="dark"
    className="section-deferred hairline-luz"
  >
    <SectionHeader
      id="market-title"
      tone="dark"
      align="center"
      eyebrow={marketContent.eyebrow}
      title={<WordsReveal text={marketContent.title} />}
      lead={marketContent.description}
    />
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
      {marketStats.map((stat, index) => {
        const isLead = index === 0;
        return (
          <SpotlightCard
            key={stat.value}
            tone="dark"
            className={cn(
              "reveal rounded-xl border border-ink-line bg-ink-900 shadow-elevated",
              index < 2 && "col-span-2",
              isLead && "lg:row-span-2"
            )}
          >
            <figure className="flex h-full flex-col p-4 md:p-7">
              <div className="flex items-start gap-1">
                <p
                  data-stat-value
                  className={
                    isLead
                      ? "text-gradient-luz font-display text-display-stat tabular-nums"
                      : "font-display text-[clamp(1.75rem,1.2rem+2.4vw,3.5rem)] leading-none font-extrabold tracking-tight text-snow tabular-nums"
                  }
                >
                  <CountUp value={stat.value} />
                </p>
                <sup className="mt-1 text-label-md font-semibold text-luz-soft">{index + 1}</sup>
              </div>
              <figcaption
                className={cn(
                  "mt-4 text-label-md text-snow-muted md:text-body-md",
                  isLead && "max-w-[36ch] text-snow md:text-body-xl lg:mt-auto"
                )}
              >
                {stat.label}
              </figcaption>
            </figure>
          </SpotlightCard>
        );
      })}
    </div>
    <ol
      data-market-footnotes
      className="mx-auto mt-10 flex max-w-3xl flex-col gap-1 text-label-md text-snow-muted md:items-center md:text-center"
    >
      {marketStats.map((stat, index) => (
        <li key={stat.value} className="flex gap-1 md:justify-center">
          <sup className="mt-1.5">{index + 1}</sup>
          <a
            href={stat.sourceUrl}
            className="inline-flex min-h-6 items-center underline underline-offset-2 hover:text-luz-soft"
          >
            {stat.source}
          </a>
        </li>
      ))}
    </ol>
    <p className="mx-auto mt-6 max-w-2xl text-center text-body-md text-snow">
      {marketContent.closing}
    </p>
    <div className="mt-10 flex justify-center">
      <SearchFocusLink
        label={marketContent.cta}
        variant="outline"
        cta="market"
        className="border-snow/30 bg-transparent text-snow hover:bg-white/10 hover:text-snow"
      />
    </div>
  </SectionWrapper>
);
