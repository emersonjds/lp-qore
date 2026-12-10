import { describe, expect, it } from "vitest";
import {
  ACCESS_FORM_FIELDS,
  ACCESS_FORM_NAME,
  buildSigninUrl,
  buildSignupUrl,
  encodeAccessLead,
  resolveAppUrl,
  validateGateEmail,
} from "../tender-access";

const TENDER_ID = "45749819000194-1-000047/2026";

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

describe("panel links", () => {
  const appUrl = "https://app.qore.com.br";

  it("sends the visitor to signup with the tender in next and the e-mail in the fragment", () => {
    expect(buildSignupUrl(appUrl, TENDER_ID, "ana+1@empresa.com.br")).toBe(
      "https://app.qore.com.br/signup?next=%2Ftenders%2Fdetail%3Fid%3D45749819000194-1-000047%252F2026#email=ana%2B1%40empresa.com.br"
    );
  });

  it("omits next when there is no tender", () => {
    expect(buildSignupUrl(appUrl, undefined, "ana@empresa.com.br")).toBe(
      "https://app.qore.com.br/signup#email=ana%40empresa.com.br"
    );
    expect(buildSigninUrl(appUrl, undefined)).toBe("https://app.qore.com.br/signin");
  });

  it("carries the tender to signin", () => {
    expect(buildSigninUrl(appUrl, TENDER_ID)).toBe(
      "https://app.qore.com.br/signin?next=%2Ftenders%2Fdetail%3Fid%3D45749819000194-1-000047%252F2026"
    );
  });
});

describe("validateGateEmail", () => {
  it("asks for an e-mail, then for a valid one", () => {
    expect(validateGateEmail("  ")).toBe("Informe seu e-mail.");
    expect(validateGateEmail("ana@empresa")).toBe(
      "Esse e-mail não parece certo. Confira e tente de novo."
    );
    expect(validateGateEmail("ana@empresa.com.br")).toBeUndefined();
  });
});

describe("encodeAccessLead", () => {
  it("encodes the Netlify form with the tender, consent and an empty honeypot", () => {
    const body = new URLSearchParams(
      encodeAccessLead({
        email: " ana@empresa.com.br ",
        tenderId: TENDER_ID,
        tenderObject: "=HYPERLINK(1)",
      })
    );
    expect(Object.fromEntries(body)).toEqual({
      "form-name": ACCESS_FORM_NAME,
      email: "ana@empresa.com.br",
      tender_id: TENDER_ID,
      tender_object: "'=HYPERLINK(1)",
      cnpj: "",
      consent: "sim",
      "bot-field": "",
    });
    expect(ACCESS_FORM_NAME).toBe("acesso");
  });

  it("sends empty tender fields when the gate was opened from the header", () => {
    const body = new URLSearchParams(encodeAccessLead({ email: "ana@empresa.com.br" }));
    expect(body.get("tender_id")).toBe("");
    expect(body.get("tender_object")).toBe("");
  });
});

describe("CNPJ carry", () => {
  it("adds the CNPJ to the signup fragment, never to next", () => {
    expect(
      buildSignupUrl("https://app.qore.com.br", undefined, "ana@empresa.com.br", "12ABC34501DE35")
    ).toBe("https://app.qore.com.br/signup#email=ana%40empresa.com.br&cnpj=12ABC34501DE35");
  });

  it("declares and sends the cnpj field of the acesso form", () => {
    expect(ACCESS_FORM_FIELDS).toContain("cnpj");
    const body = new URLSearchParams(
      encodeAccessLead({ email: "ana@empresa.com.br", cnpj: "11222333000181" })
    );
    expect(body.get("cnpj")).toBe("11222333000181");
    expect(body.get("tender_id")).toBe("");
  });
});
