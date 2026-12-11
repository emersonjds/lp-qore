import { absoluteUrl } from "@/lib/site-url";
import type { FAQItem, LegalIdentity } from "@/types";

interface StructuredDataInput {
  siteName: string;
  siteUrl: string;
  description: string;
  faqItems: readonly FAQItem[];
  legal: LegalIdentity;
  offers?: readonly { name: string; listPrice: number }[];
}

interface BreadcrumbsInput {
  siteName: string;
  siteUrl: string;
  page: { name: string; path: string };
}

const SCHEMA_CONTEXT = "https://schema.org";

const filled = (value: string): string | undefined => value.trim() || undefined;

const buildLegalFields = ({ companyName, taxId, city, state, contactEmail }: LegalIdentity) => {
  const locality = filled(city);
  const region = filled(state);
  const address =
    locality || region
      ? {
          "@type": "PostalAddress",
          addressLocality: locality,
          addressRegion: region,
          addressCountry: "BR",
        }
      : undefined;
  return Object.fromEntries(
    Object.entries({
      legalName: filled(companyName),
      taxID: filled(taxId),
      email: filled(contactEmail),
      address,
    }).filter(([, value]) => value !== undefined)
  );
};

export const buildStructuredData = ({
  siteName,
  siteUrl,
  description,
  faqItems,
  legal,
  offers = [],
}: StructuredDataInput) => {
  const homeUrl = absoluteUrl(siteUrl, "/");
  return {
    "@context": SCHEMA_CONTEXT,
    "@graph": [
      {
        "@type": "Organization",
        name: siteName,
        url: homeUrl,
        logo: absoluteUrl(siteUrl, "/apple-icon.png"),
        ...buildLegalFields(legal),
      },
      {
        "@type": "WebSite",
        name: siteName,
        url: homeUrl,
        inLanguage: "pt-BR",
        description,
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${homeUrl}?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "SoftwareApplication",
        name: siteName,
        url: homeUrl,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        inLanguage: "pt-BR",
        ...(offers.length > 0 && {
          offers: offers.map((offer) => ({
            "@type": "Offer",
            name: offer.name,
            price: offer.listPrice.toFixed(2),
            priceCurrency: "BRL",
          })),
        }),
      },
      {
        "@type": "FAQPage",
        mainEntity: faqItems.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };
};

export const buildBreadcrumbs = ({ siteName, siteUrl, page }: BreadcrumbsInput) => ({
  "@context": SCHEMA_CONTEXT,
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: siteName, item: absoluteUrl(siteUrl, "/") },
    { "@type": "ListItem", position: 2, name: page.name, item: absoluteUrl(siteUrl, page.path) },
  ],
});

export const serializeJsonLd = (data: unknown): string =>
  JSON.stringify(data).replace(/</g, "\\u003c");
