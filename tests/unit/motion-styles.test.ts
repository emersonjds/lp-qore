// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const stylesheet = readFileSync(join(process.cwd(), "src", "app", "globals.css"), "utf8");

const blockAfter = (source: string, start: number): string => {
  const open = source.indexOf("{", start);
  let depth = 0;
  for (let index = open; index < source.length; index += 1) {
    if (source[index] === "{") depth += 1;
    if (source[index] === "}") depth -= 1;
    if (depth === 0) return source.slice(open + 1, index);
  }
  return source.slice(open + 1);
};

const blocksOf = (header: RegExp): string[] =>
  [...stylesheet.matchAll(header)].map((match) => blockAfter(stylesheet, match.index));

const motionAllowedBlocks = blocksOf(/@media[^{]*prefers-reduced-motion: no-preference[^{]*/g).join(
  "\n"
);

describe("motion styles", () => {
  it("animates keyframes only with opacity and transform", () => {
    const properties = blocksOf(/@keyframes [\w-]+\s*/g).flatMap((block) =>
      [...block.matchAll(/([\w-]+)\s*:/g)].map((match) => match[1])
    );
    expect(properties.length).toBeGreaterThan(0);
    expect(
      properties.filter((property) => property !== "opacity" && property !== "transform")
    ).toEqual([]);
  });

  it.each(["pop-in"])(
    "reveals text in %s by movement only, so contrast holds on every frame",
    (name) => {
      const [block] = blocksOf(new RegExp(`@keyframes ${name}\\s*`, "g"));
      expect(block).toBeDefined();
      expect(block).not.toMatch(/opacity/);
    }
  );

  it.each([
    "data-proposal-progress",
    "data-certificates",
    "data-before-after",
    "data-coverage-map",
    "data-audit-card",
    "data-hub-ring",
    "coverage-hub",
    "data-hero-rotator",
    "data-screen-active",
    "data-mobile-cta",
  ])("carries no styles for the removed %s section", (selector) => {
    expect(stylesheet).not.toContain(selector);
  });

  it.each([
    "[data-tender-card]",
    '[data-deadline-tone="urgent"]',
    "[data-tender-details]",
    '[data-slot="dialog-content"][data-state="open"]',
    '[data-slot="dialog-overlay"][data-state="open"]',
    "[data-gate-check]",
    '[data-slot="button"][data-variant="default"]:hover::after',
  ])("runs the %s entrance only for users who accept motion", (selector) => {
    expect(motionAllowedBlocks).toContain(selector);
  });

  it.each(["reveal-up", "grow-x", "marquee", "notify-in", "lift", "word-up", "ping-soft"])(
    "defines the %s keyframes",
    (name) => {
      expect(stylesheet).toMatch(new RegExp(`@keyframes ${name}\\s*\\{`));
    }
  );

  it.each([
    "--reveal-distance: 24px",
    "--duration-reveal: 700ms",
    "animation-timeline: view()",
    ".marquee-track",
    ".marquee:hover .marquee-track",
    ".marquee:focus-within .marquee-track",
    ".words-reveal .word",
    ".scroll-progress",
    "animation-timeline: scroll(root)",
  ])("keeps %s for users who accept motion only", (rule) => {
    expect(motionAllowedBlocks).toContain(rule);
  });

  it("shows the brasões as a static wrapped grid with no duplicate track by default", () => {
    const [components] = blocksOf(/@layer components\s*/g);
    expect(components).toMatch(/\.marquee-track\s*\{[^}]*flex-wrap: wrap/);
    expect(components).toMatch(/\.marquee-track\[aria-hidden="true"\]\s*\{[^}]*display: none/);
    expect(stylesheet).not.toContain("marquee-toggle");
    expect(stylesheet).not.toContain("data-reveal");
  });

  it("defers rendering of sections below the hero", () => {
    expect(stylesheet).toMatch(
      /\.section-deferred\s*\{[^}]*content-visibility: auto;[^}]*contain-intrinsic-size: auto 600px/
    );
  });
});
