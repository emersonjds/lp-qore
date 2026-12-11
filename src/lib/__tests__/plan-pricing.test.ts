import { describe, expect, it } from "vitest";
import { annualMonthlyEquivalent, annualTotal, formatPrice, launchPrice } from "../plan-pricing";

describe("launchPrice", () => {
  it("takes 20% off the list price, rounded to cents", () => {
    expect(launchPrice(149)).toBe(119.2);
    expect(launchPrice(349)).toBe(279.2);
    expect(launchPrice(99)).toBe(79.2);
    expect(launchPrice(0.05)).toBe(0.04);
  });
});

describe("annualTotal", () => {
  it("charges ten months for a year", () => {
    expect(annualTotal(119.2)).toBe(1192);
    expect(annualTotal(279.2)).toBe(2792);
    expect(annualTotal(79.2)).toBe(792);
  });
});

describe("annualMonthlyEquivalent", () => {
  it("spreads the yearly charge over twelve months, rounded to cents", () => {
    expect(annualMonthlyEquivalent(119.2)).toBe(99.33);
    expect(annualMonthlyEquivalent(279.2)).toBe(232.67);
    expect(annualMonthlyEquivalent(79.2)).toBe(66);
    expect(annualMonthlyEquivalent(149)).toBe(124.17);
  });
});

describe("formatPrice", () => {
  it("formats reais the Brazilian way", () => {
    expect(formatPrice(159.2)).toBe("R$ 159,20");
    expect(formatPrice(319.2)).toBe("R$ 319,20");
    expect(formatPrice(199)).toBe("R$ 199,00");
    expect(formatPrice(1192)).toBe("R$ 1.192,00");
  });
});
