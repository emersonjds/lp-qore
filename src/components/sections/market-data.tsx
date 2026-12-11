import { CountUp } from "@/components/motion/count-up";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { marketContent, marketStats } from "@/config/market-data";
import { revealStyle } from "@/lib/stagger-style";
import { SearchFocusLink } from "./search-focus-link";

export const MarketData = () => (
  <SectionWrapper id="mercado" aria-labelledby="market-title" className="section-deferred">
    <div data-reveal className="reveal max-w-3xl">
      <p className="text-label-sm tracking-wider text-primary uppercase">{marketContent.eyebrow}</p>
      <h2 id="market-title" className="mt-2 text-headline-lg-mobile md:text-headline-lg">
        {marketContent.title}
      </h2>
      <p className="mt-2 text-body-lg text-muted-foreground">{marketContent.description}</p>
    </div>
    <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {marketStats.map((stat, index) => (
        <figure
          key={stat.value}
          data-reveal
          style={revealStyle(index)}
          className="reveal flex flex-col rounded-xl bg-card p-6 shadow-xs"
        >
          <CountUp value={stat.value} className="font-display text-headline-lg text-primary" />
          <p className="mt-2 text-body-md text-foreground">{stat.label}</p>
          <figcaption className="mt-auto pt-4 text-caption text-muted-foreground">
            <a href={stat.sourceUrl} className="underline underline-offset-2 hover:text-primary">
              {stat.source}
            </a>
          </figcaption>
        </figure>
      ))}
    </div>
    <p className="mt-6 text-body-md text-muted-foreground">{marketContent.closing}</p>
    <div className="mt-6">
      <SearchFocusLink label={marketContent.cta} variant="outline" cta="market" />
    </div>
  </SectionWrapper>
);
