import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as getLlmsFullTxt } from "../llms-full.txt/route";
import { GET as getLlmsTxt } from "../llms.txt/route";
import robots from "../robots";
import sitemap from "../sitemap";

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

describe("sitemap", () => {
  it("lists the home, contact, privacy and careers pages, never the tender preview", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls.slice(0, 4)).toEqual([
      "https://qore.com.br/",
      "https://qore.com.br/contato/",
      "https://qore.com.br/privacidade/",
      "https://qore.com.br/carreiras/",
    ]);
    expect(urls).toHaveLength(14);
    expect(urls).toContain("https://qore.com.br/carreiras/forward-deployed-engineer/");
  });

  it("dates every entry with a valid lastmod", () => {
    sitemap().forEach((entry) =>
      expect(Number.isNaN(new Date(entry.lastModified ?? "").getTime())).toBe(false)
    );
  });
});

describe("robots", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("names every search and AI crawler, keeps the catch-all and points to the sitemap once launched", () => {
    vi.stubEnv("QORE_LAUNCH", "true");
    expect(robots()).toEqual({
      rules: [
        { userAgent: SEARCH_AND_AI_CRAWLERS, allow: "/" },
        { userAgent: "*", allow: "/" },
      ],
      sitemap: "https://qore.com.br/sitemap.xml",
    });
  });

  it("disallows every crawler while the site is not launched", () => {
    vi.stubEnv("QORE_LAUNCH", "");
    expect(robots()).toEqual({
      rules: [{ userAgent: "*", disallow: "/" }],
      sitemap: "https://qore.com.br/sitemap.xml",
    });
  });
});

describe("llms.txt routes", () => {
  it("serves both files as UTF-8 plain text", async () => {
    for (const response of [getLlmsTxt(), getLlmsFullTxt()]) {
      expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
      expect(await response.text()).toMatch(/^# Qore\n/);
    }
  });
});
