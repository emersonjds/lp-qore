import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { isLaunched } from "@/lib/site-metadata";
import { absoluteUrl } from "@/lib/site-url";

export const dynamic = "force-static";

const SEARCH_AND_AI_CRAWLERS = [
  "Googlebot",
  "Bingbot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
];

const robots = (): MetadataRoute.Robots => ({
  rules: isLaunched()
    ? [
        { userAgent: SEARCH_AND_AI_CRAWLERS, allow: "/" },
        { userAgent: "*", allow: "/" },
      ]
    : [{ userAgent: "*", disallow: "/" }],
  sitemap: absoluteUrl(siteConfig.url, "/sitemap.xml"),
});

export default robots;
