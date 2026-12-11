import { describe, expect, it } from "vitest";
import { FORBIDDEN_TERMS } from "../forbidden-terms";

const mentionsForbiddenTerm = (text: string): boolean =>
  FORBIDDEN_TERMS.some((term) => text.toLowerCase().includes(term.toLowerCase()));

describe("FORBIDDEN_TERMS", () => {
  it.each([
    "Assine a Qore hoje",
    "Assine já e economize",
    "Assinatura mensal sem fidelidade",
    "Cancele sua assinatura quando quiser",
    "Assinar o plano Profissional",
    "Conheça os planos de assinatura",
  ])("blocks subscription phrasing: %s", (text) => {
    expect(mentionsForbiddenTerm(text)).toBe(true);
  });

  it.each([
    "Assinatura eletrônica",
    "Assine declarações e propostas",
    "Assinar documento com certificado digital em nuvem",
    "Documento assinado",
  ])("allows document signing: %s", (text) => {
    expect(mentionsForbiddenTerm(text)).toBe(false);
  });
});
