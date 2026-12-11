import { CoverageMarquee } from "@/components/sections/coverage-marquee";
import { EndCta } from "@/components/sections/end-cta";
import { Faq } from "@/components/sections/faq";
import { Hero } from "@/components/sections/hero";
import { Features } from "@/components/sections/features";
import { HowItWorks } from "@/components/sections/how-it-works";
import { MarketData } from "@/components/sections/market-data";
import { faqItems } from "@/config/faq";
import { siteConfig } from "@/config/site";
import { buildStructuredData, serializeJsonLd } from "@/lib/structured-data";

const HomePage = () => (
  <main id="conteudo" tabIndex={-1}>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd(
          buildStructuredData({
            siteName: siteConfig.name,
            siteUrl: siteConfig.url,
            description: siteConfig.description,
            faqItems,
          })
        ),
      }}
    />
    <Hero />
    <CoverageMarquee />
    <Features />
    <HowItWorks />
    <MarketData />
    <Faq />
    <EndCta />
  </main>
);

export default HomePage;
