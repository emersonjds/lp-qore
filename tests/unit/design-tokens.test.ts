// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const stylesheet = readFileSync(join(process.cwd(), "src", "app", "globals.css"), "utf8");

describe("globals.css", () => {
  it("uses the Institutional Clarity emerald as primary", () => {
    expect(stylesheet).toContain("--color-primary: #047857;");
    expect(stylesheet).toContain("--color-primary-hover: #065f46;");
  });

  it("declares the Stitch surface ladder used for section alternation and simulated screens", () => {
    expect(stylesheet).toContain("--color-foreground: #0b1c30;");
    expect(stylesheet).toContain("--color-surface-low: #eff4ff;");
    expect(stylesheet).toContain("--color-surface-container: #e5eeff;");
    expect(stylesheet).toContain("--color-surface-container-high: #dce9ff;");
    expect(stylesheet).toContain("--color-primary-fixed: #97f5cc;");
    expect(stylesheet).toContain("--color-primary-deep: #005d42;");
  });

  it("declares the display font token", () => {
    expect(stylesheet).toContain("--font-display: var(--font-hanken-grotesk)");
  });

  it("declares the headline scale", () => {
    expect(stylesheet).toContain("--text-headline-xl: 2.5rem;");
    expect(stylesheet).toContain("--text-headline-xl-mobile: 1.875rem;");
  });

  it("imports no external stylesheet", () => {
    expect(stylesheet).not.toMatch(/@import\s+url\(/);
    expect(stylesheet).not.toMatch(/@import[^;]*http/);
  });

  it("draws the dual focus ring outside any cascade layer", () => {
    expect(stylesheet).toContain(
      ":focus-visible {\n  outline: 2px solid transparent;\n  box-shadow:\n    0 0 0 2px #ffffff,\n    0 0 0 4px var(--color-ring);\n}"
    );
  });
  it.each([
    "--color-ink-950: #04111f",
    "--color-ink-900: #0b1c30",
    "--color-ink-800: #13294a",
    "--color-snow: #e8f0fa",
    "--color-snow-muted: #a3b3c7",
    "--color-luz: #34d399",
    "--color-luz-soft: #6ee7b7",
    "--color-lime: #bef264",
    "--color-sol: #fbbf24",
    "--color-forest: #022c22",
    "--radius-2xl: 2rem",
    "--text-display-1:",
    "--text-display-2:",
    "--text-eyebrow:",
    "--shadow-glow:",
    "--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1)",
  ])("declares the vivid layer token %s", (token) => {
    expect(stylesheet).toContain(token);
  });

  it.each([
    "text-gradient-luz",
    "bg-mesh-dark",
    "bg-mesh-forest",
    "bg-grain",
    "gradient-border",
    "hairline-luz",
  ])("ships the %s utility", (name) => {
    expect(stylesheet).toMatch(new RegExp(`@utility ${name}\\s*\\{`));
  });
});
