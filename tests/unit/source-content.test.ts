// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FORBIDDEN_TERMS } from "../forbidden-terms";

const SOURCE_DIRECTORY = join(process.cwd(), "src");
const listSourceFiles = (): string[] =>
  readdirSync(SOURCE_DIRECTORY, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(ts|tsx|css)$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name));

describe("source content", () => {
  it.each(FORBIDDEN_TERMS)("never mentions %s", (term) => {
    const offenders = listSourceFiles().filter((file) =>
      readFileSync(file, "utf8").toLowerCase().includes(term.toLowerCase())
    );
    expect(offenders).toEqual([]);
  });

  it("keeps no preview gate for example content", () => {
    const root = process.cwd();
    expect(existsSync(join(SOURCE_DIRECTORY, "components", "layout", "placeholder-gate.tsx"))).toBe(
      false
    );
    expect(existsSync(join(SOURCE_DIRECTORY, "config", "placeholders.ts"))).toBe(false);
    expect(
      listSourceFiles().filter((file) =>
        readFileSync(file, "utf8").includes("NEXT_PUBLIC_SHOW_PLACEHOLDERS")
      )
    ).toEqual([]);
    expect(readFileSync(join(root, "next.config.ts"), "utf8")).not.toContain("PLACEHOLDERS");
  });

  it("keeps no panel screenshots nor their capture script", () => {
    const root = process.cwd();
    expect(existsSync(join(root, "docs", "design", "screenshots"))).toBe(false);
    expect(existsSync(join(root, "scripts", "capture-screenshots.mjs"))).toBe(false);
    expect(readFileSync(join(root, "package.json"), "utf8")).not.toContain("screenshots:capture");
    expect(readFileSync(join(root, "netlify.toml"), "utf8")).not.toContain("/screenshots/");
    expect(readFileSync(join(root, "README.md"), "utf8")).not.toContain("screenshots");
  });

  it("keeps accessible labels and screen-reader copy in src/config, not inline", () => {
    const inlineCopy = /aria-label="[^"]|className="sr-only[^"]*">\s*[^\s<{]/;
    const offenders = listSourceFiles().filter(
      (file) =>
        file.endsWith(".tsx") &&
        !file.includes("__tests__") &&
        !file.includes(join("components", "ui")) &&
        inlineCopy.test(readFileSync(file, "utf8"))
    );
    expect(offenders).toEqual([]);
  });

  it("has no /login route", () => {
    expect(existsSync(join(SOURCE_DIRECTORY, "app", "login"))).toBe(false);
  });

  it("publishes no rating or review in structured data", () => {
    const structuredData = readFileSync(
      join(SOURCE_DIRECTORY, "lib", "structured-data.ts"),
      "utf8"
    );
    expect(structuredData).not.toMatch(/aggregateRating|"review"|Review/);
  });
});
