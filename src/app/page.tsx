import { JsonLd } from "@/components/layout/json-ld";
import { About } from "@/components/sections/about";
import { AppTeaser } from "@/components/sections/app-teaser";
import { EndCta } from "@/components/sections/end-cta";
import { Faq } from "@/components/sections/faq";
import { Hero } from "@/components/sections/hero";
import { Features } from "@/components/sections/features";
import { HowItWorks } from "@/components/sections/how-it-works";
import { MarketData } from "@/components/sections/market-data";
import { Plans } from "@/components/sections/plans";
import { Testimonials } from "@/components/sections/testimonials";
import { faqItems } from "@/config/faq";
import { plans } from "@/config/plans";
import { siteConfig } from "@/config/site";
import { buildStructuredData } from "@/lib/structured-data";

const HomePage = () => (
  <main id="conteudo" tabIndex={-1}>
    <JsonLd
      data={buildStructuredData({
        siteName: siteConfig.name,
        siteUrl: siteConfig.url,
        description: siteConfig.description,
        faqItems,
        legal: siteConfig.legal,
        offers: plans,
      })}
    />
    <Hero />
    <Features />
    <HowItWorks />
    <MarketData />
    <Testimonials />
    <Plans />
    <AppTeaser />
    <About />
    <Faq />
    <EndCta />
  </main>
);

export default HomePage;
