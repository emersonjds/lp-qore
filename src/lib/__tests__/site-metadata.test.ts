import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";
import { buildRootMetadata } from "../site-metadata";

const metadata = buildRootMetadata({
  ...siteConfig,
  siteName: siteConfig.name,
  siteUrl: "https://preview.qore.com.br",
});

const OG_TITLE = "Qore: encontre editais abertos em SP";
const OG_DESCRIPTION =
  "Busca grátis nos editais do PNCP. Acompanhe prazos e riscos de habilitação com uma conta.";

describe("buildRootMetadata", () => {
  it("sets the canonical base from the site URL", () => {
    expect(metadata.metadataBase?.toString()).toBe("https://preview.qore.com.br/");
    expect(metadata.alternates?.canonical).toBe("/");
  });

  it("titles pages with the positioning title, not the slogan, and a template", () => {
    expect(metadata.title).toEqual({
      default: "Qore | Editais abertos em SP, direto do PNCP",
      template: "%s | Qore",
    });
  });

  it("describes the platform for search results", () => {
    expect(metadata.description).toBe(
      "Busque editais abertos em SP publicados no PNCP, sem cadastro. Escolha um e acompanhe prazos e riscos de habilitação na Qore."
    );
  });

  it("shares its own title and description on Open Graph and Twitter", () => {
    expect(metadata.openGraph).toMatchObject({ title: OG_TITLE, description: OG_DESCRIPTION });
    expect(metadata.twitter).toMatchObject({ title: OG_TITLE, description: OG_DESCRIPTION });
  });

  it("shares a cache-busted 1200×630 Open Graph image and a large Twitter card", () => {
    expect(metadata.openGraph).toMatchObject({
      locale: "pt_BR",
      type: "website",
      images: [{ url: "/og.png?v=2", width: 1200, height: 630, alt: OG_TITLE }],
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      images: ["/og.png?v=2"],
    });
  });
});

describe("siteConfig", () => {
  it("carries the positioning slogan", () => {
    expect(siteConfig.slogan).toBe("Editais abertos em SP, em um só lugar.");
  });
});
