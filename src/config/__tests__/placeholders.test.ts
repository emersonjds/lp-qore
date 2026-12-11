// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LegalIdentity, PlaceholderBlock } from "@/types";
import {
  arePlaceholdersEnabled,
  assertPlaceholderPolicy,
  findFakeMarkers,
  placeholderBlocks,
  placeholderStrings,
  resolveBlock,
} from "../placeholders";

const completeLegal: LegalIdentity = {
  companyName: "Qore Tecnologia Ltda",
  taxId: "12.345.678/0001-90",
  city: "São Paulo",
  state: "SP",
  contactEmail: "contato@qore.com.br",
  dataProtectionOfficer: "Encarregado",
};
const emptyLegal: LegalIdentity = { ...completeLegal, companyName: "" };
const exampleBlock: PlaceholderBlock<{ quote: string }> = {
  placeholder: true,
  items: [{ quote: "Citação de exemplo" }],
};
const realBlock: PlaceholderBlock<{ quote: string }> = {
  placeholder: false,
  items: [{ quote: "Texto real" }],
};

afterEach(() => vi.unstubAllEnvs());

describe("assertPlaceholderPolicy", () => {
  it("fails a production deploy that shows placeholders", () => {
    expect(() =>
      assertPlaceholderPolicy(
        { NEXT_PUBLIC_SHOW_PLACEHOLDERS: "true", CONTEXT: "production", QORE_LAUNCH: "true" },
        completeLegal
      )
    ).toThrow("NEXT_PUBLIC_SHOW_PLACEHOLDERS=true is not allowed on a production deploy");
  });

  it("treats a production build on the canonical URL as a production deploy", () => {
    expect(() =>
      assertPlaceholderPolicy(
        {
          NEXT_PUBLIC_SHOW_PLACEHOLDERS: "true",
          NODE_ENV: "production",
          NEXT_PUBLIC_SITE_URL: "https://qore.com.br/",
          QORE_LAUNCH: "true",
        },
        completeLegal
      )
    ).toThrow();
  });

  it.each([
    { NEXT_PUBLIC_SHOW_PLACEHOLDERS: "true", CONTEXT: "deploy-preview" },
    { NEXT_PUBLIC_SHOW_PLACEHOLDERS: "true", NODE_ENV: "production" },
    { CONTEXT: "production" },
    { NEXT_PUBLIC_SHOW_PLACEHOLDERS: "false", CONTEXT: "production" },
  ])("allows %o", (env) => {
    expect(() => assertPlaceholderPolicy(env, completeLegal)).not.toThrow();
  });

  it("fails a production deploy while the legal identity is empty", () => {
    expect(() =>
      assertPlaceholderPolicy({ CONTEXT: "production", QORE_LAUNCH: "true" }, emptyLegal)
    ).toThrow("siteConfig.legal must be filled before a production deploy");
    expect(() =>
      assertPlaceholderPolicy({ CONTEXT: "branch-deploy", QORE_LAUNCH: "true" }, emptyLegal)
    ).not.toThrow();
  });

  it("skips both guards while the site is not launched", () => {
    expect(() =>
      assertPlaceholderPolicy(
        { NEXT_PUBLIC_SHOW_PLACEHOLDERS: "true", CONTEXT: "production" },
        emptyLegal
      )
    ).not.toThrow();
  });
});

describe("resolveBlock", () => {
  it("hides an example block unless the flag is on", () => {
    expect(resolveBlock(exampleBlock, {})).toBeNull();
    expect(resolveBlock(exampleBlock, { NEXT_PUBLIC_SHOW_PLACEHOLDERS: "true" })).toEqual(
      exampleBlock.items
    );
    expect(resolveBlock(realBlock, {})).toEqual(realBlock.items);
  });

  it("reads the flag from the process environment by default", () => {
    vi.stubEnv("NEXT_PUBLIC_SHOW_PLACEHOLDERS", "true");
    expect(arePlaceholdersEnabled()).toBe(true);
    expect(resolveBlock(exampleBlock)).toEqual(exampleBlock.items);
  });
});

describe("placeholder content", () => {
  it("flags fake markers left in a block published as real", () => {
    const leaky: PlaceholderBlock<{ name: string; photo: string }> = {
      placeholder: false,
      items: [
        { name: "Nome Exemplo 1", photo: "/team/a.webp" },
        { name: "Ana", photo: "/placeholders/ana.webp" },
        { name: "Plano a R$ 000", photo: "" },
      ],
    };
    expect(findFakeMarkers(leaky)).toEqual([
      "Nome Exemplo 1",
      "/placeholders/ana.webp",
      "Plano a R$ 000",
    ]);
    expect(findFakeMarkers(exampleBlock)).toEqual([]);
  });

  it("keeps every real block free of fake markers", () => {
    placeholderBlocks.forEach((block) => expect(findFakeMarkers(block)).toEqual([]));
  });

  it("lists the strings of example blocks only", () => {
    expect(placeholderStrings([exampleBlock, realBlock])).toEqual(["Citação de exemplo"]);
  });

  it("skips single words that real copy shares, such as plan ids and roles", () => {
    const block = {
      placeholder: true,
      items: [{ id: "consultoria", role: "Sócio", price: "R$ 000" }],
    };
    expect(placeholderStrings([block])).toEqual(["R$ 000"]);
  });
});

describe("next.config", () => {
  it("fails the build before emitting when placeholders reach production", async () => {
    vi.stubEnv("NEXT_PUBLIC_SHOW_PLACEHOLDERS", "true");
    vi.stubEnv("CONTEXT", "production");
    vi.stubEnv("QORE_LAUNCH", "true");
    vi.resetModules();
    await expect(import("../../../next.config")).rejects.toThrow(/NEXT_PUBLIC_SHOW_PLACEHOLDERS/);
  });
});
