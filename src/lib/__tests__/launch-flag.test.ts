import { describe, expect, it } from "vitest";
import { buildRootMetadata, isLaunched } from "../site-metadata";

const input = {
  siteName: "Qore",
  title: "Qore | Editais",
  description: "Busque editais.",
  ogTitle: "Qore",
  ogDescription: "Busca grátis.",
  siteUrl: "https://qore.com.br",
};

describe("QORE_LAUNCH", () => {
  it.each([
    [{ QORE_LAUNCH: "true" }, true],
    [{ QORE_LAUNCH: "1" }, false],
    [{}, false],
  ])("reads %o as launched = %s", (env, expected) => {
    expect(isLaunched(env)).toBe(expected);
  });

  it("keeps the home out of the index until launch", () => {
    expect(buildRootMetadata({ ...input, launched: false }).robots).toEqual({
      index: false,
      follow: false,
    });
  });

  it("indexes the home once launched", () => {
    expect(buildRootMetadata({ ...input, launched: true }).robots).toEqual({
      index: true,
      follow: true,
    });
  });
});
