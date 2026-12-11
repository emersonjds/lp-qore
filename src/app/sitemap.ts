import type { MetadataRoute } from "next";
import { jobOpenings } from "@/config/careers";
import { CAREERS_HREF } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { absoluteUrl } from "@/lib/site-url";

export const dynamic = "force-static";

const sitemap = (): MetadataRoute.Sitemap => {
  const lastModified = new Date();
  return [
    {
      url: absoluteUrl(siteConfig.url, "/"),
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: absoluteUrl(siteConfig.url, "/contato/"),
      lastModified,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: absoluteUrl(siteConfig.url, "/privacidade/"),
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: absoluteUrl(siteConfig.url, CAREERS_HREF),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    ...jobOpenings.map((opening) => ({
      url: absoluteUrl(siteConfig.url, `${CAREERS_HREF}${opening.slug}/`),
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ];
};

export default sitemap;
