import { describe, expect, it } from "vitest";
import { classifyQuery, formatCnpj, isValidCnpj, normalizeCnpj } from "../cnpj";

describe("classifyQuery", () => {
  it.each([
    ["11.222.333/0001-81", "11222333000181"],
    ["11222333000181", "11222333000181"],
    [" 12.abc.345/01de-35 ", "12ABC34501DE35"],
    ["12abc34501de35", "12ABC34501DE35"],
  ])("reads %j as a CNPJ", (raw, cnpj) => {
    expect(classifyQuery(raw)).toEqual({ kind: "cnpj", cnpj });
  });

  it("reads 11 digits as a probable CPF, never as a CNPJ", () => {
    expect(classifyQuery("123.456.789-09")).toEqual({ kind: "cpf" });
  });

  it.each(["1122233300018", "112223330001811", "11222333"])(
    "reads %j as a malformed CNPJ",
    (raw) => {
      expect(classifyQuery(raw)).toEqual({ kind: "malformed" });
    }
  );

  it.each(["uniforme escolar", "abcdefghijklmn", "2024", "limpeza", "11.222.333/0001-81!"])(
    "reads %j as a keyword",
    (raw) => {
      expect(classifyQuery(raw)).toEqual({ kind: "keyword", query: raw.trim() });
    }
  );
});

describe("isValidCnpj", () => {
  it.each(["11222333000181", "11.222.333/0001-81", "12ABC34501DE35", "12.abc.345/01de-35"])(
    "accepts %j",
    (value) => {
      expect(isValidCnpj(value)).toBe(true);
    }
  );

  it.each([
    "11222333000182",
    "12ABC34501DE36",
    "11111111111111",
    "AAAAAAAAAAAAAA",
    "1122233300018",
    "112223330001811",
  ])("rejects %j", (value) => {
    expect(isValidCnpj(value)).toBe(false);
  });
});

describe("formatCnpj", () => {
  it("formats numeric and alphanumeric CNPJs", () => {
    expect(formatCnpj("11222333000181")).toBe("11.222.333/0001-81");
    expect(formatCnpj("12abc34501de35")).toBe("12.ABC.345/01DE-35");
  });

  it("normalizes any punctuation", () => {
    expect(normalizeCnpj(" 11 222.333/0001-81 ")).toBe("11222333000181");
  });
});
