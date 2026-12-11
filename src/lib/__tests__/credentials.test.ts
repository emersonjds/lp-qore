import { describe, expect, it } from "vitest";
import {
  COMMON_PASSWORDS,
  detectIdentifier,
  isCnpjValid,
  isEmailValid,
  isPasswordValid,
  maskCnpj,
  passwordRules,
  passwordStrength,
} from "../credentials";

describe("passwordRules", () => {
  it("reports every rule as met for a strong password", () => {
    expect(passwordRules("Radar#2027", "ana@empresa.com.br")).toEqual({
      length: true,
      uppercase: true,
      lowercase: true,
      number: true,
      symbol: true,
      notCommon: true,
      notEmail: true,
    });
  });

  it.each([
    ["length", "Ra#2027"],
    ["uppercase", "radar#2027"],
    ["lowercase", "RADAR#2027"],
    ["number", "Radar#Qore"],
    ["symbol", "Radar2027x"],
  ] as const)("fails %s alone on %j", (rule, password) => {
    const rules = passwordRules(password);
    expect(rules[rule]).toBe(false);
    expect(Object.values(rules).filter((met) => !met)).toHaveLength(1);
  });

  it("does not count a space as a symbol", () => {
    expect(passwordRules("Radar 2027").symbol).toBe(false);
  });

  it("accepts accented letters as upper and lower case", () => {
    expect(passwordRules("ÉRICA").uppercase).toBe(true);
    expect(passwordRules("ção").lowercase).toBe(true);
  });

  it("rejects passwords from the common list ignoring case", () => {
    expect(passwordRules("Senha@123").notCommon).toBe(false);
    expect(passwordRules("SENHA@123").notCommon).toBe(false);
  });

  it("rejects a password containing the e-mail local part ignoring case", () => {
    expect(passwordRules("Joana.Silva#27", "joana.silva@empresa.com.br").notEmail).toBe(false);
  });

  it("ignores the e-mail rule without an e-mail or with a local part under 3 characters", () => {
    expect(passwordRules("Radar#2027").notEmail).toBe(true);
    expect(passwordRules("Radar#2027", "").notEmail).toBe(true);
    expect(passwordRules("Radar#2027", "ra@empresa.com.br").notEmail).toBe(true);
  });
});

describe("COMMON_PASSWORDS", () => {
  it("holds 20 distinct entries", () => {
    expect(new Set(COMMON_PASSWORDS.map((entry) => entry.toLowerCase())).size).toBe(20);
  });
});

describe("isPasswordValid", () => {
  it("is true only when every rule is met", () => {
    expect(isPasswordValid("Radar#2027", "ana@empresa.com.br")).toBe(true);
    expect(isPasswordValid("Radar2027")).toBe(false);
    expect(isPasswordValid("Admin@123")).toBe(false);
    expect(isPasswordValid("Marcos#2027", "marcos@empresa.com.br")).toBe(false);
  });
});

describe("passwordStrength", () => {
  it.each([
    ["", 0],
    [" ", 1],
    ["abc", 1],
    ["abc1", 1],
    ["abcdefg1", 2],
    ["Abcdefg1", 3],
    ["Radar#2027", 4],
  ])("scores %j as %i", (password, score) => {
    expect(passwordStrength(password)).toBe(score);
  });

  it("caps a common or e-mail-based password at 1", () => {
    expect(passwordStrength("Senha@123")).toBe(1);
    expect(passwordStrength("Marcos#2027", "marcos@empresa.com.br")).toBe(1);
  });
});

describe("detectIdentifier", () => {
  it("treats input with @ as a trimmed e-mail", () => {
    expect(detectIdentifier(" ana@empresa.com.br ")).toEqual({
      kind: "email",
      value: "ana@empresa.com.br",
    });
  });

  it.each([
    ["11.222.333/0001-81", "11222333000181"],
    ["11222333000181", "11222333000181"],
    [" 12.abc.345/01de-35 ", "12ABC34501DE35"],
  ])("normalizes %j as a CNPJ", (input, value) => {
    expect(detectIdentifier(input)).toEqual({ kind: "cnpj", value });
  });
});

describe("maskCnpj", () => {
  it.each([
    ["", ""],
    ["11", "11"],
    ["112", "11.2"],
    ["112223", "11.222.3"],
    ["112223330", "11.222.333/0"],
    ["1122233300018", "11.222.333/0001-8"],
    ["11222333000181", "11.222.333/0001-81"],
    ["112223330001819", "11.222.333/0001-81"],
    ["12abc34501de35", "12.ABC.345/01DE-35"],
    ["11.222.333/0001-81", "11.222.333/0001-81"],
  ])("masks %j as %j", (input, masked) => {
    expect(maskCnpj(input)).toBe(masked);
  });
});

describe("isCnpjValid", () => {
  it("checks numeric and alphanumeric check digits", () => {
    expect(isCnpjValid("11.222.333/0001-81")).toBe(true);
    expect(isCnpjValid("12.ABC.345/01DE-35")).toBe(true);
    expect(isCnpjValid("11.222.333/0001-82")).toBe(false);
    expect(isCnpjValid("11111111111111")).toBe(false);
  });
});

describe("isEmailValid", () => {
  it("accepts a well-formed e-mail and rejects the rest", () => {
    expect(isEmailValid(" ana@empresa.com.br ")).toBe(true);
    expect(isEmailValid("ana@empresa")).toBe(false);
    expect(isEmailValid("ana empresa.com")).toBe(false);
  });
});
