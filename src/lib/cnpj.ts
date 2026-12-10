const FIRST_CHECK_WEIGHTS = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const SECOND_CHECK_WEIGHTS = [6, ...FIRST_CHECK_WEIGHTS];
const CNPJ_PATTERN = /^[0-9A-Z]{12}[0-9]{2}$/;
const CNPJ_CHARACTERS = /^[0-9A-Za-z./\- ]+$/;
const CPF_LENGTH = 11;
const CNPJ_LENGTH = 14;

export type QueryKind =
  | { kind: "cnpj"; cnpj: string }
  | { kind: "cpf" }
  | { kind: "malformed" }
  | { kind: "keyword"; query: string };

export const normalizeCnpj = (value: string): string =>
  value
    .trim()
    .toUpperCase()
    .replace(/[./\-\s]/g, "");

export const classifyQuery = (raw: string): QueryKind => {
  const compact = normalizeCnpj(raw);
  if (CNPJ_CHARACTERS.test(raw.trim()) && CNPJ_PATTERN.test(compact))
    return { kind: "cnpj", cnpj: compact };
  if (/^\d{8,18}$/.test(compact) && compact.length !== CNPJ_LENGTH)
    return compact.length === CPF_LENGTH ? { kind: "cpf" } : { kind: "malformed" };
  return { kind: "keyword", query: raw.trim() };
};

const checkDigit = (characters: string, weights: readonly number[]): number => {
  const sum = weights.reduce(
    (total, weight, index) => total + (characters.charCodeAt(index) - 48) * weight,
    0
  );
  const remainder = sum % 11;
  return remainder < 2 ? 0 : 11 - remainder;
};

export const isValidCnpj = (value: string): boolean => {
  const cnpj = normalizeCnpj(value);
  if (!CNPJ_PATTERN.test(cnpj) || /^(.)\1+$/.test(cnpj)) return false;
  return (
    checkDigit(cnpj, FIRST_CHECK_WEIGHTS) === Number(cnpj[12]) &&
    checkDigit(cnpj, SECOND_CHECK_WEIGHTS) === Number(cnpj[13])
  );
};

export const formatCnpj = (value: string): string =>
  normalizeCnpj(value).replace(/^(.{2})(.{3})(.{3})(.{4})(.{2})$/, "$1.$2.$3/$4-$5");
