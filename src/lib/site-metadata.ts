import type { Metadata } from "next";

interface RootMetadataInput {
  siteName: string;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  siteUrl: string;
  launched?: boolean;
}

interface PageMetadataInput {
  siteName: string;
  title: string;
  description: string;
  path: string;
}

type Environment = Readonly<Record<string, string | undefined>>;

export const isLaunched = (env: Environment = process.env): boolean => env.QORE_LAUNCH === "true";

const OG_IMAGE_URL = "/og.png?v=2";

const buildSharing = (siteName: string, path: string, title: string, description: string) =>
  ({
    openGraph: {
      type: "website",
      locale: "pt_BR",
      url: path,
      siteName,
      title,
      description,
      images: [{ url: OG_IMAGE_URL, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE_URL],
    },
  }) satisfies Metadata;

const buildAlternates = (path: string) => ({ canonical: path, languages: { "pt-BR": path } });

export const buildRootMetadata = ({
  siteName,
  title,
  description,
  ogTitle,
  ogDescription,
  siteUrl,
  launched = isLaunched(),
}: RootMetadataInput): Metadata => ({
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s | ${siteName}` },
  description,
  alternates: buildAlternates("/"),
  ...buildSharing(siteName, "/", ogTitle, ogDescription),
  robots: { index: launched, follow: launched },
});

export const buildPageMetadata = ({
  siteName,
  title,
  description,
  path,
}: PageMetadataInput): Metadata => ({
  title,
  description,
  alternates: buildAlternates(path),
  ...buildSharing(siteName, path, `${title} | ${siteName}`, description),
});
