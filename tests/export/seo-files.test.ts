import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { placeholderBlocks, placeholderStrings } from "../../src/config/placeholders";

const OUT_DIRECTORY = join(process.cwd(), "out");
const SEO_FILES = ["llms.txt", "llms-full.txt", "robots.txt", "sitemap.xml"];
const JSON_LD = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;

const readOut = (file: string) => readFileSync(join(OUT_DIRECTORY, file), "utf8");

const listHtmlFiles = (): string[] =>
  readdirSync(OUT_DIRECTORY, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
    .map((entry) => join(entry.parentPath, entry.name));

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isTypedNode = (node: unknown): boolean => isRecord(node) && typeof node["@type"] === "string";

beforeAll(() => {
  if (!existsSync(join(OUT_DIRECTORY, "index.html")))
    throw new Error("Run pnpm build before pnpm test:export");
});

describe("SEO and LLM files", () => {
  it.each(SEO_FILES)("exports %s at the site root", (file) => {
    expect(existsSync(join(OUT_DIRECTORY, file))).toBe(true);
  });

  it.each(SEO_FILES)("keeps example content out of %s", (file) => {
    if (process.env.NEXT_PUBLIC_SHOW_PLACEHOLDERS === "true") return;
    const text = readOut(file);
    expect(placeholderStrings(placeholderBlocks).filter((fake) => text.includes(fake))).toEqual([]);
  });

  it("lets AI crawlers in once launched, keeps everyone out before, and dates every sitemap entry", () => {
    const launched = process.env.QORE_LAUNCH === "true";
    expect(readOut("robots.txt")).toMatch(
      launched ? /User-Agent: GPTBot[\s\S]*Allow: \// : /User-Agent: \*\nDisallow: \//
    );
    expect(readOut("index.html").includes('content="noindex, nofollow"')).toBe(!launched);
    expect(readOut("index.html")).not.toContain("<canvas");
    const sitemap = readOut("sitemap.xml");
    expect(sitemap.match(/<url>/g)).toHaveLength(3);
    expect(sitemap.match(/<lastmod>/g)).toHaveLength(3);
  });
});

describe("JSON-LD", () => {
  it("parses on every page and declares schema.org types", () => {
    const blocks = listHtmlFiles().flatMap((file) =>
      [...readFileSync(file, "utf8").matchAll(JSON_LD)].map(([, json]) => ({ file, json }))
    );
    expect(blocks.length).toBeGreaterThanOrEqual(3);
    blocks.forEach(({ file, json }) => {
      const data: unknown = JSON.parse(json);
      if (!isRecord(data)) throw new Error(`${file}: JSON-LD is not an object`);
      expect(data["@context"], file).toBe("https://schema.org");
      const nodes = Array.isArray(data["@graph"]) ? data["@graph"] : [data];
      expect(nodes.every(isTypedNode), file).toBe(true);
    });
  });
});
