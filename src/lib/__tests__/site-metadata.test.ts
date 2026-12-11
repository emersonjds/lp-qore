import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";
import { buildPageMetadata, buildRootMetadata } from "../site-metadata";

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
      "Encontre os editais certos para a sua empresa, entenda cada um com a página citada e não perca nenhum prazo. Teste 7 dias grátis."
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

describe("hreflang", () => {
  it("declares the home as the pt-BR version", () => {
    expect(metadata.alternates?.languages).toEqual({ "pt-BR": "/" });
  });
});

describe("buildPageMetadata", () => {
  const page = buildPageMetadata({
    siteName: "Qore",
    title: "Falar com a gente",
    description: "Conte o porte da empresa.",
    path: "/contato/",
  });

  it("gives the subpage its own title, description, canonical and hreflang", () => {
    expect(page).toMatchObject({
      title: "Falar com a gente",
      description: "Conte o porte da empresa.",
      alternates: { canonical: "/contato/", languages: { "pt-BR": "/contato/" } },
    });
  });

  it("shares the subpage, not the home, on Open Graph and Twitter", () => {
    expect(page.openGraph).toMatchObject({
      type: "website",
      locale: "pt_BR",
      url: "/contato/",
      siteName: "Qore",
      title: "Falar com a gente | Qore",
      description: "Conte o porte da empresa.",
      images: [{ url: "/og.png?v=2", width: 1200, height: 630 }],
    });
    expect(page.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Falar com a gente | Qore",
      description: "Conte o porte da empresa.",
    });
  });
});

describe("siteConfig", () => {
  it("carries the positioning slogan", () => {
    expect(siteConfig.slogan).toBe("Editais abertos em SP, em um só lugar.");
  });
});
