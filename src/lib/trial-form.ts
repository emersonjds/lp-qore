import { companySizes, monthlyTenderRanges } from "@/config/contact-form";
import { trialFormCopy } from "@/config/trial-form";
import type { PlanId } from "@/types";
import { isValidEmail, postNetlifyForm } from "./contact-form";
import { isValidBrazilianPhone } from "./phone";
import { toSpreadsheetSafe } from "./spreadsheet-safe";

export type TrialSource = "header" | "hero" | "plan" | "about" | "faq" | "end" | "footer" | "app";
export type TrialPlan = PlanId | "nao-informado";

export interface TrialContext {
  plan: TrialPlan;
  source: TrialSource;
}

export interface TrialFormValues {
  name: string;
  email: string;
  phone: string;
  company: string;
  companySize: string;
  monthlyTenders: string;
  consent: boolean;
}

export type TrialFieldName = keyof TrialFormValues;
export type TrialFormErrors = Partial<Record<TrialFieldName, string>>;

export const TRIAL_FORM_NAME = "licenca-teste";
export const TRIAL_DRAFT_KEY = "trial-draft";
export const TRIAL_FORM_FIELDS = [
  "name",
  "email",
  "phone",
  "company",
  "companySize",
  "monthlyTenders",
  "plan",
  "source",
  "consent",
  "bot-field",
] as const;

const FIELD_ORDER: readonly TrialFieldName[] = [
  "name",
  "email",
  "phone",
  "company",
  "companySize",
  "monthlyTenders",
  "consent",
];

export const EMPTY_TRIAL_VALUES: TrialFormValues = {
  name: "",
  email: "",
  phone: "",
  company: "",
  companySize: "",
  monthlyTenders: "",
  consent: false,
};

const isOneOf = (options: readonly string[], value: string): boolean => options.includes(value);

export const validateTrialForm = (values: TrialFormValues): TrialFormErrors => {
  const { errors: messages } = trialFormCopy;
  const errors: TrialFormErrors = {};
  if (values.name.trim().length < 2) errors.name = messages.name;
  if (!isValidEmail(values.email)) errors.email = messages.email;
  if (values.phone.trim() && !isValidBrazilianPhone(values.phone)) errors.phone = messages.phone;
  if (values.company.trim().length < 2) errors.company = messages.company;
  if (!isOneOf(companySizes, values.companySize)) errors.companySize = messages.companySize;
  if (!isOneOf(monthlyTenderRanges, values.monthlyTenders))
    errors.monthlyTenders = messages.monthlyTenders;
  if (!values.consent) errors.consent = messages.consent;
  return errors;
};

export const firstInvalidTrialField = (errors: TrialFormErrors): TrialFieldName | undefined =>
  FIELD_ORDER.find((field) => errors[field] !== undefined);

export const encodeTrialSubmission = (values: TrialFormValues, context: TrialContext): string =>
  new URLSearchParams({
    "form-name": TRIAL_FORM_NAME,
    name: toSpreadsheetSafe(values.name.trim()),
    email: toSpreadsheetSafe(values.email.trim()),
    phone: values.phone,
    company: toSpreadsheetSafe(values.company.trim()),
    companySize: values.companySize,
    monthlyTenders: values.monthlyTenders,
    plan: context.plan,
    source: context.source,
    consent: values.consent ? "sim" : "nao",
    "bot-field": "",
  }).toString();

export const submitTrial = (
  values: TrialFormValues,
  context: TrialContext,
  fetcher: typeof fetch = fetch
): Promise<boolean> => postNetlifyForm(encodeTrialSubmission(values, context), fetcher);

export const readTrialDraft = (): TrialFormValues => {
  try {
    const draft: unknown = JSON.parse(window.sessionStorage.getItem(TRIAL_DRAFT_KEY) ?? "{}");
    if (draft === null || typeof draft !== "object") return EMPTY_TRIAL_VALUES;
    const restored = { ...EMPTY_TRIAL_VALUES };
    for (const [field, value] of Object.entries(draft)) {
      if (field !== "consent" && field in restored && typeof value === "string")
        Object.assign(restored, { [field]: value });
    }
    return restored;
  } catch {
    return EMPTY_TRIAL_VALUES;
  }
};

export const saveTrialDraft = (values: TrialFormValues): void => {
  const draft: Partial<TrialFormValues> = { ...values };
  delete draft.consent;
  try {
    window.sessionStorage.setItem(TRIAL_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    return;
  }
};

export const clearTrialDraft = (): void => {
  try {
    window.sessionStorage.removeItem(TRIAL_DRAFT_KEY);
  } catch {
    return;
  }
};
