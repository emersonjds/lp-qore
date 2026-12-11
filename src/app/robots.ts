import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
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
  rules: [
    { userAgent: SEARCH_AND_AI_CRAWLERS, allow: "/" },
    { userAgent: "*", allow: "/" },
  ],
  sitemap: absoluteUrl(siteConfig.url, "/sitemap.xml"),
});

export default robots;
