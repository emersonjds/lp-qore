import { describe, expect, it } from "vitest";
import { formatPrice, launchPrice } from "../plan-pricing";

describe("launchPrice", () => {
  it("takes 20% off the list price, rounded to cents", () => {
    expect(launchPrice(199)).toBe(159.2);
    expect(launchPrice(399)).toBe(319.2);
    expect(launchPrice(0.05)).toBe(0.04);
  });
});

describe("formatPrice", () => {
  it("formats reais the Brazilian way", () => {
    expect(formatPrice(159.2)).toBe("R$ 159,20");
    expect(formatPrice(319.2)).toBe("R$ 319,20");
    expect(formatPrice(199)).toBe("R$ 199,00");
  });
});
