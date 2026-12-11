import { Container } from "@/components/layout/container";
import { heroContent } from "@/config/home-content";
import { siteConfig } from "@/config/site";
import { TenderSearch } from "./tender-search";

export const Hero = () => (
  <section
    id="busca-editais"
    aria-labelledby="hero-title"
    className="pt-10 pb-12 md:pt-16 md:pb-16"
  >
    <Container className="max-w-3xl">
      <p className="text-label-sm tracking-wider text-primary uppercase">{heroContent.eyebrow}</p>
      <h1
        id="hero-title"
        className="mt-3 text-headline-xl-mobile text-foreground md:text-headline-xl"
      >
        {heroContent.title}
      </h1>
      <p className="mt-3 text-body-lg text-muted-foreground">{heroContent.subtitle}</p>
      <div className="mt-8">
        <TenderSearch appUrl={siteConfig.appUrl} />
      </div>
    </Container>
  </section>
);
