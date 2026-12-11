// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LegalIdentity } from "@/types";
import { assertLaunchPolicy } from "../launch-guard";

const completeLegal: LegalIdentity = {
  companyName: "Qore Tecnologia Ltda",
  taxId: "12.345.678/0001-90",
  city: "São Paulo",
  state: "SP",
  contactEmail: "contato@qore.com.br",
  dataProtectionOfficer: "Encarregado",
};
const emptyLegal: LegalIdentity = { ...completeLegal, companyName: "" };
const LEGAL_ERROR = "siteConfig.legal must be filled before a production deploy";

afterEach(() => vi.unstubAllEnvs());

describe("assertLaunchPolicy", () => {
  it("fails a launched production deploy while the legal identity is empty", () => {
    expect(() =>
      assertLaunchPolicy({ CONTEXT: "production", QORE_LAUNCH: "true" }, emptyLegal)
    ).toThrow(LEGAL_ERROR);
  });

  it("treats a production build on the canonical URL as a production deploy", () => {
    expect(() =>
      assertLaunchPolicy(
        {
          NODE_ENV: "production",
          NEXT_PUBLIC_SITE_URL: "https://qore.com.br/",
          QORE_LAUNCH: "true",
        },
        emptyLegal
      )
    ).toThrow(LEGAL_ERROR);
  });

  it.each([
    { CONTEXT: "branch-deploy", QORE_LAUNCH: "true" },
    { NODE_ENV: "production", QORE_LAUNCH: "true" },
    { CONTEXT: "production" },
  ])("lets %o through with an empty legal identity", (env) => {
    expect(() => assertLaunchPolicy(env, emptyLegal)).not.toThrow();
  });

  it("lets a launched production deploy through once the legal identity is filled", () => {
    expect(() =>
      assertLaunchPolicy({ CONTEXT: "production", QORE_LAUNCH: "true" }, completeLegal)
    ).not.toThrow();
  });
});

describe("next.config", () => {
  it("fails the build before emitting when a launched production deploy has no legal identity", async () => {
    vi.stubEnv("CONTEXT", "production");
    vi.stubEnv("QORE_LAUNCH", "true");
    vi.resetModules();
    await expect(import("../../../next.config")).rejects.toThrow(/siteConfig\.legal/);
  });
});
