import { EndCta } from "@/components/sections/end-cta";
import { Faq } from "@/components/sections/faq";
import { Hero } from "@/components/sections/hero";
import { HowItWorks } from "@/components/sections/how-it-works";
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
    <HowItWorks />
    <Faq />
    <EndCta />
  </main>
);

export default HomePage;
