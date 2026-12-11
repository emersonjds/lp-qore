import { describe, expect, it } from "vitest";
import { formatCountFrame } from "../count-frame";

describe("formatCountFrame", () => {
  it("counts the number inside the text and keeps prefix and suffix", () => {
    expect(formatCountFrame("~174 mil", 0)).toBe("~0 mil");
    expect(formatCountFrame("~174 mil", 0.5)).toBe("~87 mil");
    expect(formatCountFrame("~174 mil", 1)).toBe("~174 mil");
  });

  it("keeps the Brazilian thousands separator", () => {
    expect(formatCountFrame("3.817", 0.5)).toBe("1.909");
    expect(formatCountFrame("3.817", 1)).toBe("3.817");
  });

  it("counts percentages", () => {
    expect(formatCountFrame("87%", 0)).toBe("0%");
  });

  it("counts decimal values with the Brazilian comma and keeps the decimal places", () => {
    expect(formatCountFrame("R$ 4,2M", 0)).toBe("R$ 0,0M");
    expect(formatCountFrame("R$ 4,2M", 0.5)).toBe("R$ 2,1M");
    expect(formatCountFrame("R$ 4,2M", 1)).toBe("R$ 4,2M");
    expect(formatCountFrame("34,8%", 0)).toBe("0,0%");
    expect(formatCountFrame("34,8%", 0.5)).toBe("17,4%");
    expect(formatCountFrame("34,8%", 1)).toBe("34,8%");
  });

  it("counts the market figures and keeps the words static", () => {
    expect(formatCountFrame("7.650", 0.5)).toBe("3.825");
    expect(formatCountFrame("R$ 33 bi", 0)).toBe("R$ 0 bi");
    expect(formatCountFrame("R$ 42,4 bi", 0.5)).toBe("R$ 21,2 bi");
    expect(formatCountFrame("12% do PIB", 0.5)).toBe("6% do PIB");
  });

  it("counts the sourced market figures, ranges included", () => {
    expect(formatCountFrame("R$ 1 tri", 0)).toBe("R$ 0 tri");
    expect(formatCountFrame("R$ 1 tri", 1)).toBe("R$ 1 tri");
    expect(formatCountFrame("12 a 16%", 0)).toBe("0 a 0%");
    expect(formatCountFrame("12 a 16%", 0.5)).toBe("6 a 8%");
    expect(formatCountFrame("12 a 16%", 1)).toBe("12 a 16%");
    expect(formatCountFrame("R$ 272,6 bi", 0.5)).toBe("R$ 136,3 bi");
    expect(formatCountFrame("R$ 272,6 bi", 1)).toBe("R$ 272,6 bi");
    expect(formatCountFrame("205", 0.5)).toBe("103");
  });

  it("leaves text without a number untouched", () => {
    expect(formatCountFrame("Válida", 0.3)).toBe("Válida");
  });
});
