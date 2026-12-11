import { normalizeCnpj } from "./cnpj";

export { isValidCnpj as isCnpjValid } from "./cnpj";
export { isValidEmail as isEmailValid } from "./contact-form";

export const COMMON_PASSWORDS: readonly string[] = [
  "123456",
  "12345678",
  "123456789",
  "password",
  "senha123",
  "qwerty123",
  "abc12345",
  "brasil123",
  "Senha@123",
  "Senha123!",
  "Senha@1234",
  "Mudar@123",
  "Mudar123!",
  "Admin@123",
  "Password1!",
  "P@ssw0rd",
  "Qwerty@123",
  "Abc@1234",
  "Brasil@123",
  "Qore@123",
];

const COMMON_PASSWORD_SET = new Set(COMMON_PASSWORDS.map((entry) => entry.toLowerCase()));
const MIN_PASSWORD_LENGTH = 8;
const MIN_EMAIL_LOCAL_PART_LENGTH = 3;
const CNPJ_LENGTH = 14;
const CNPJ_SEPARATOR_BEFORE: Readonly<Record<number, string>> = { 2: ".", 5: ".", 8: "/", 12: "-" };

export type PasswordRule =
  "length" | "uppercase" | "lowercase" | "number" | "symbol" | "notCommon" | "notEmail";

export type PasswordRules = Record<PasswordRule, boolean>;

export type Identifier = { kind: "email"; value: string } | { kind: "cnpj"; value: string };

export type PasswordStrength = 0 | 1 | 2 | 3 | 4;

const containsEmailLocalPart = (password: string, email: string): boolean => {
  const localPart = email.trim().split("@")[0].toLowerCase();
  return (
    localPart.length >= MIN_EMAIL_LOCAL_PART_LENGTH && password.toLowerCase().includes(localPart)
  );
};

export const passwordRules = (password: string, email = ""): PasswordRules => ({
  length: password.length >= MIN_PASSWORD_LENGTH,
  uppercase: /\p{Lu}/u.test(password),
  lowercase: /\p{Ll}/u.test(password),
  number: /\d/.test(password),
  symbol: /[^\p{L}\p{N}\s]/u.test(password),
  notCommon: !COMMON_PASSWORD_SET.has(password.toLowerCase()),
  notEmail: !containsEmailLocalPart(password, email),
});

export const isPasswordValid = (password: string, email = ""): boolean =>
  Object.values(passwordRules(password, email)).every(Boolean);

export const passwordStrength = (password: string, email = ""): PasswordStrength => {
  if (password.length === 0) return 0;
  const { notCommon, notEmail, ...composition } = passwordRules(password, email);
  if (!notCommon || !notEmail) return 1;
  const met = Object.values(composition).filter(Boolean).length;
  if (met === 5) return 4;
  if (met === 4) return 3;
  return met === 3 ? 2 : 1;
};

export const detectIdentifier = (input: string): Identifier =>
  input.includes("@")
    ? { kind: "email", value: input.trim() }
    : { kind: "cnpj", value: normalizeCnpj(input) };

export const maskCnpj = (value: string): string =>
  [...normalizeCnpj(value).slice(0, CNPJ_LENGTH)]
    .map((character, index) => (CNPJ_SEPARATOR_BEFORE[index] ?? "") + character)
    .join("");
