import { SectionHeader } from "@/components/layout/section-header";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { featureTabs, featuresContent } from "@/config/features";
import { FeaturesStory } from "./features-story";

export const Features = () => (
  <SectionWrapper id="funcionalidades" aria-labelledby="features-title" tone="light">
    <SectionHeader
      id="features-title"
      eyebrow={featuresContent.eyebrow}
      title={featuresContent.title}
      lead={featuresContent.description}
      className="max-w-3xl"
    />
    <FeaturesStory steps={featureTabs} />
  </SectionWrapper>
);
