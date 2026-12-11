import { describe, expect, it } from "vitest";
import { faqItems } from "@/config/faq";
import { plans } from "@/config/plans";
import { formatPrice } from "@/lib/plan-pricing";

describe("faqItems", () => {
  it("quotes the same list prices as the pricing table", () => {
    const priceAnswer = faqItems.find((item) => item.question === "Quanto custa a Qore?")?.answer;
    plans.forEach((plan) => expect(priceAnswer).toContain(formatPrice(plan.listPrice)));
  });
});
