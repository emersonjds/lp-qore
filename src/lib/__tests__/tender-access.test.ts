import { describe, expect, it } from "vitest";
import {
  ACCESS_FORM_FIELDS,
  ACCESS_FORM_NAME,
  buildOnboardingUrl,
  encodeAccessLead,
  resolveAppUrl,
} from "../tender-access";

describe("resolveAppUrl", () => {
  it.each([
    ["https://app.qore.com.br", "https://app.qore.com.br"],
    ["https://app.qore.com.br/", "https://app.qore.com.br"],
    [" http://localhost:3000 ", "http://localhost:3000"],
  ])("accepts %j", (value, expected) => {
    expect(resolveAppUrl(value)).toBe(expected);
  });

  it.each([undefined, "", "   ", "app.qore.com.br", "http://app.qore.com.br", "ftp://x.com"])(
    "falls back to state B for %j",
    (value) => {
      expect(resolveAppUrl(value)).toBeNull();
    }
  );

  it("accepts the NEXT_PUBLIC_APP_URL this build was given", () => {
    const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
    if (configured) expect(resolveAppUrl(configured)).not.toBeNull();
  });
});

describe("buildOnboardingUrl", () => {
  it("carries the CNPJ digits and the plan", () => {
    expect(buildOnboardingUrl("https://app.qore.com.br", "11222333000181", "pro")).toBe(
      "https://app.qore.com.br/onboarding?cnpj=11222333000181&plan=pro"
    );
    expect(buildOnboardingUrl("https://app.qore.com.br", "", "")).toBe(
      "https://app.qore.com.br/onboarding"
    );
  });
});

describe("encodeAccessLead", () => {
  it("encodes the acesso form with spreadsheet-safe text and an empty honeypot", () => {
    const body = new URLSearchParams(
      encodeAccessLead({
        name: "=HYPERLINK(1)",
        email: " ana@empresa.com.br ",
        cnpj: "11222333000181",
        plan: "pro",
        origin: "cnpj",
      })
    );
    expect(Object.fromEntries(body)).toEqual({
      "form-name": ACCESS_FORM_NAME,
      nome: "'=HYPERLINK(1)",
      email: "ana@empresa.com.br",
      cnpj: "11222333000181",
      plano: "pro",
      origem: "cnpj",
      "bot-field": "",
    });
    expect(ACCESS_FORM_NAME).toBe("acesso");
    expect(ACCESS_FORM_FIELDS).not.toContain("password");
  });
});
