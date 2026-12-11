import { SectionWrapper } from "@/components/layout/section-wrapper";
import { featureTabs, featuresContent } from "@/config/features";
import { FeaturesTabs } from "./features-tabs";

export const Features = () => (
  <SectionWrapper
    id="funcionalidades"
    aria-labelledby="features-title"
    className="section-deferred bg-surface-low"
  >
    <div data-reveal className="reveal mb-10 max-w-3xl">
      <p className="text-label-sm tracking-wider text-primary uppercase">
        {featuresContent.eyebrow}
      </p>
      <h2 id="features-title" className="mt-2 text-headline-lg-mobile md:text-headline-lg">
        {featuresContent.title}
      </h2>
      <p className="mt-2 text-body-lg text-muted-foreground">{featuresContent.description}</p>
    </div>
    <FeaturesTabs tabs={featureTabs} />
  </SectionWrapper>
);
