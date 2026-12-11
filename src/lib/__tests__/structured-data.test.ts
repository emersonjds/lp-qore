import { describe, expect, it } from "vitest";
import type { LegalIdentity } from "@/types";
import { buildBreadcrumbs, buildStructuredData, serializeJsonLd } from "../structured-data";

const EMPTY_LEGAL: LegalIdentity = {
  companyName: "",
  taxId: "",
  city: "",
  state: "",
  contactEmail: "",
  dataProtectionOfficer: "",
};

const input = {
  siteName: "Qore",
  siteUrl: "https://preview.qore.com.br",
  description: "Descrição",
  faqItems: [{ question: "Quanto custa?", answer: "Ainda não publicamos preço." }],
  legal: EMPTY_LEGAL,
};

describe("buildStructuredData", () => {
  it("describes the organization, the website, the software and the FAQ", () => {
    const data = buildStructuredData(input);
    expect(data["@context"]).toBe("https://schema.org");
    expect(data["@graph"].map((node) => node["@type"])).toEqual([
      "Organization",
      "WebSite",
      "SoftwareApplication",
      "FAQPage",
    ]);
  });

  it("derives every URL from the site origin", () => {
    const [organization, website] = buildStructuredData(input)["@graph"];
    expect(organization).toMatchObject({
      url: "https://preview.qore.com.br/",
      logo: "https://preview.qore.com.br/apple-icon.png",
    });
    expect(website).toMatchObject({ url: "https://preview.qore.com.br/", inLanguage: "pt-BR" });
  });

  it("lets search engines send a query straight to the tender search", () => {
    const website = buildStructuredData(input)["@graph"][1];
    expect(website).toMatchObject({
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: "https://preview.qore.com.br/?q={search_term_string}",
        },
        "query-input": "required name=search_term_string",
      },
    });
  });

  it("describes the web app with one BRL offer per plan at its list price", () => {
    const software = buildStructuredData({
      ...input,
      offers: [
        { name: "Essencial", listPrice: 199 },
        { name: "Profissional", listPrice: 399 },
      ],
    })["@graph"][2];
    expect(software).toMatchObject({
      name: "Qore",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: "https://preview.qore.com.br/",
      offers: [
        { "@type": "Offer", name: "Essencial", price: "199.00", priceCurrency: "BRL" },
        { "@type": "Offer", name: "Profissional", price: "399.00", priceCurrency: "BRL" },
      ],
    });
  });

  it("leaves offers out when no plan is given", () => {
    expect(JSON.stringify(buildStructuredData(input)["@graph"][2])).not.toMatch(/offers|price/);
  });

  it("never publishes ratings, reviews or legal fields that are still empty", () => {
    const json = JSON.stringify(buildStructuredData(input));
    expect(json).not.toMatch(
      /Offer|"price|"review|aggregateRating|sameAs|address|founder|taxID|legalName|email/
    );
  });

  it("publishes only the legal data that is filled", () => {
    const organization = buildStructuredData({
      ...input,
      legal: { ...EMPTY_LEGAL, companyName: "Qore Tecnologia Ltda", taxId: "12.345.678/0001-95" },
    })["@graph"][0];
    expect(organization).toMatchObject({
      legalName: "Qore Tecnologia Ltda",
      taxID: "12.345.678/0001-95",
    });
    expect(organization).not.toHaveProperty("address");
    expect(organization).not.toHaveProperty("email");

    const located = buildStructuredData({
      ...input,
      legal: { ...EMPTY_LEGAL, city: "São Paulo", state: "SP", contactEmail: "oi@qore.com.br" },
    })["@graph"][0];
    expect(located).toMatchObject({
      email: "oi@qore.com.br",
      address: {
        "@type": "PostalAddress",
        addressLocality: "São Paulo",
        addressRegion: "SP",
        addressCountry: "BR",
      },
    });
  });

  it("maps FAQ items to questions and answers", () => {
    const faqPage = buildStructuredData(input)["@graph"][3];
    expect(faqPage).toEqual({
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Quanto custa?",
          acceptedAnswer: { "@type": "Answer", text: "Ainda não publicamos preço." },
        },
      ],
    });
  });
});

describe("buildBreadcrumbs", () => {
  it("links the subpage back to the home", () => {
    expect(
      buildBreadcrumbs({
        siteName: "Qore",
        siteUrl: "https://preview.qore.com.br",
        page: { name: "Falar com a gente", path: "/contato/" },
      })
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Qore", item: "https://preview.qore.com.br/" },
        {
          "@type": "ListItem",
          position: 2,
          name: "Falar com a gente",
          item: "https://preview.qore.com.br/contato/",
        },
      ],
    });
  });
});

describe("serializeJsonLd", () => {
  it("escapes angle brackets so the script tag cannot be closed early", () => {
    expect(serializeJsonLd({ text: "</script>" })).toBe('{"text":"\\u003c/script>"}');
  });
});
