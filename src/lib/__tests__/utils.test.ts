import { describe, expect, it } from "vitest";
import { cn } from "../utils";

describe("cn", () => {
  it.each(["display-1", "display-2", "display-stat", "body-xl", "eyebrow", "body-md"])(
    "keeps the text-%s size next to a text colour",
    (size) => {
      expect(cn(`text-${size}`, "text-foreground")).toBe(`text-${size} text-foreground`);
    }
  );

  it("still lets a later size win over an earlier one", () => {
    expect(cn("text-display-2", "text-display-1")).toBe("text-display-1");
  });
});
