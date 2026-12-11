import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SpotlightCard } from "../spotlight-card";

describe("SpotlightCard", () => {
  it("follows the pointer with the spotlight and resets the tilt on leave", () => {
    render(
      <SpotlightCard tone="dark">
        <p>Conteúdo</p>
      </SpotlightCard>
    );
    const card = screen.getByRole("article");
    fireEvent.pointerMove(card, { clientX: 10, clientY: 20 });
    expect(card.style.getPropertyValue("--spot-x")).toBe("10px");
    expect(card.style.getPropertyValue("--spot-y")).toBe("20px");
    fireEvent.pointerLeave(card);
    expect(card.style.getPropertyValue("--tilt-x")).toBe("0deg");
    expect(card.querySelector("[aria-hidden='true']")?.className).toContain("rgb(52_211_153/0.12)");
  });

  it("uses the light spotlight on light bands", () => {
    render(<SpotlightCard tone="light">x</SpotlightCard>);
    expect(screen.getByRole("article").querySelector("[aria-hidden='true']")?.className).toContain(
      "rgb(4_120_87/0.06)"
    );
  });
});
