import { gateCopy } from "@/config/tender-search";
import { isValidEmail } from "./contact-form";
import { toSpreadsheetSafe } from "./spreadsheet-safe";

export const ACCESS_FORM_NAME = "acesso";
export const ACCESS_FORM_FIELDS = [
  "email",
  "tender_id",
  "tender_object",
  "cnpj",
  "consent",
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

const nextQuery = (tenderId: string | undefined): string =>
  tenderId
    ? `?next=${encodeURIComponent(`/tenders/detail?id=${encodeURIComponent(tenderId)}`)}`
    : "";

const cnpjFragment = (cnpj: string | undefined): string =>
  cnpj ? `&cnpj=${encodeURIComponent(cnpj)}` : "";

export const buildSignupUrl = (
  appUrl: string,
  tenderId: string | undefined,
  email: string,
  cnpj?: string
) =>
  `${appUrl}/signup${nextQuery(tenderId)}#email=${encodeURIComponent(email.trim())}${cnpjFragment(cnpj)}`;

export const buildSigninUrl = (appUrl: string, tenderId: string | undefined) =>
  `${appUrl}/signin${nextQuery(tenderId)}`;

export const validateGateEmail = (email: string): string | undefined => {
  if (!email.trim()) return gateCopy.emailErrorEmpty;
  if (!isValidEmail(email)) return gateCopy.emailErrorInvalid;
  return undefined;
};

interface AccessLead {
  email: string;
  tenderId?: string;
  tenderObject?: string;
  cnpj?: string;
}

export const encodeAccessLead = ({
  email,
  tenderId = "",
  tenderObject = "",
  cnpj = "",
}: AccessLead) =>
  new URLSearchParams({
    "form-name": ACCESS_FORM_NAME,
    email: toSpreadsheetSafe(email.trim()),
    tender_id: tenderId,
    tender_object: toSpreadsheetSafe(tenderObject),
    cnpj,
    consent: "sim",
    "bot-field": "",
  }).toString();
