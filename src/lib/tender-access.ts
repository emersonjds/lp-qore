import { toSpreadsheetSafe } from "./spreadsheet-safe";

export const ACCESS_FORM_NAME = "acesso";
export const ACCESS_FORM_FIELDS = [
  "nome",
  "email",
  "cnpj",
  "plano",
  "origem",
  "bot-field",
] as const;

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

export const resolveAppUrl = (value: string | undefined): string | null => {
  const candidate = value?.trim();
  if (!candidate) return null;
  try {
    const url = new URL(candidate);
    const isSecure =
      url.protocol === "https:" || (url.protocol === "http:" && LOCAL_HOSTS.has(url.hostname));
    return isSecure ? url.origin : null;
  } catch {
    return null;
  }
};

export const buildOnboardingUrl = (appUrl: string, cnpj: string, plan: string): string => {
  const query = new URLSearchParams();
  if (cnpj) query.set("cnpj", cnpj);
  if (plan) query.set("plan", plan);
  const search = query.toString();
  return `${appUrl}/onboarding${search ? `?${search}` : ""}`;
};

interface AccessLead {
  name: string;
  email: string;
  cnpj: string;
  plan: string;
  origin: string;
}

export const encodeAccessLead = ({ name, email, cnpj, plan, origin }: AccessLead) =>
  new URLSearchParams({
    "form-name": ACCESS_FORM_NAME,
    nome: toSpreadsheetSafe(name.trim()),
    email: toSpreadsheetSafe(email.trim()),
    cnpj,
    plano: plan,
    origem: origin,
    "bot-field": "",
  }).toString();
