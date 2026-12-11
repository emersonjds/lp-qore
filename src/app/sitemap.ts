import type { MetadataRoute } from "next";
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
  ];
};

export default sitemap;
