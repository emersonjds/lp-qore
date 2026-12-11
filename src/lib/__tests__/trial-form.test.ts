import { afterEach, describe, expect, it, vi } from "vitest";
import {
  EMPTY_TRIAL_VALUES,
  TRIAL_DRAFT_KEY,
  clearTrialDraft,
  encodeTrialSubmission,
  firstInvalidTrialField,
  readTrialDraft,
  saveTrialDraft,
  submitTrial,
  validateTrialForm,
  type TrialFormValues,
} from "../trial-form";

const validValues: TrialFormValues = {
  name: "Maria Souza",
  email: "maria@empresa.com.br",
  phone: "",
  company: "Limpeza Souza",
  companySize: "MEI/ME/EPP",
  monthlyTenders: "1 a 5",
  consent: true,
};

afterEach(() => window.sessionStorage.clear());

describe("validateTrialForm", () => {
  it("accepts a complete form with the phone left blank", () => {
    expect(validateTrialForm(validValues)).toEqual({});
  });

  it("returns the fixed message of every invalid field", () => {
    expect(validateTrialForm({ ...EMPTY_TRIAL_VALUES, email: "maria@", phone: "1199" })).toEqual({
      name: "Digite o seu nome.",
      email: "Digite um e-mail válido.",
      phone: "Digite o telefone com DDD.",
      company: "Digite o nome da empresa ou o CNPJ.",
      companySize: "Selecione o porte da empresa.",
      monthlyTenders: "Selecione quantas licitações por mês.",
      consent: "Marque a autorização para continuar.",
    });
  });

  it("points at the first invalid field in reading order", () => {
    expect(firstInvalidTrialField({ consent: "x", email: "y" })).toBe("email");
    expect(firstInvalidTrialField({})).toBeUndefined();
  });
});

describe("encodeTrialSubmission", () => {
  it("posts the Netlify form name, plan, source and consent, neutralising formulas", () => {
    const body = new URLSearchParams(
      encodeTrialSubmission(
        { ...validValues, company: "=HYPERLINK()" },
        { plan: "profissional", source: "plan" }
      )
    );
    expect(body.get("form-name")).toBe("licenca-teste");
    expect(body.get("plan")).toBe("profissional");
    expect(body.get("source")).toBe("plan");
    expect(body.get("consent")).toBe("sim");
    expect(body.get("company")).toBe("'=HYPERLINK()");
    expect(body.get("bot-field")).toBe("");
  });
});

describe("submitTrial", () => {
  it("reports success only for an ok response", async () => {
    const ok = vi.fn().mockResolvedValue(new Response(null, { status: 200 }));
    const failed = vi.fn().mockResolvedValue(new Response("boom", { status: 500 }));
    const context = { plan: "nao-informado", source: "end" } as const;
    await expect(submitTrial(validValues, context, ok)).resolves.toBe(true);
    await expect(submitTrial(validValues, context, failed)).resolves.toBe(false);
  });
});

describe("trial draft", () => {
  it("restores typed values but never the consent", () => {
    saveTrialDraft(validValues);
    expect(window.sessionStorage.getItem(TRIAL_DRAFT_KEY)).not.toContain("consent");
    expect(readTrialDraft()).toEqual({ ...validValues, consent: false });
    clearTrialDraft();
    expect(readTrialDraft()).toEqual(EMPTY_TRIAL_VALUES);
  });

  it("falls back to an empty form on a corrupt draft", () => {
    window.sessionStorage.setItem(TRIAL_DRAFT_KEY, "{not json");
    expect(readTrialDraft()).toEqual(EMPTY_TRIAL_VALUES);
  });
});
