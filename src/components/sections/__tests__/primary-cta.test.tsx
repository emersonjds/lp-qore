import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Contact } from "../contact";
import { EndCta } from "../end-cta";
import { Header } from "../header";
import { Hero } from "../hero";

const DARK_TEXT_CLASS =
  /(^|\s)text-(foreground|muted-foreground|black|primary|secondary-foreground|(slate|gray|zinc|neutral|stone|emerald)-\d{3})(\s|$)/;

describe("Primary CTAs", () => {
  it("render white text on emerald everywhere on the page", () => {
    render(
      <>
        <Header appUrl={null} />
        <Hero />
        <EndCta />
        <Contact />
      </>
    );
    const primaryButtons = [
      ...document.body.querySelectorAll('[data-slot="button"][data-variant="default"]'),
    ].filter((button) => button.getAttribute("data-cta") !== "header");
    expect(primaryButtons.map((button) => button.getAttribute("data-cta"))).toEqual(
      expect.arrayContaining(["hero-primary", "trial-submit", "contact-submit"])
    );
    primaryButtons.forEach((button) => {
      expect(button).toHaveClass("bg-primary", "text-primary-foreground");
      expect(button.className).not.toMatch(DARK_TEXT_CLASS);
    });
  });

  it("fills the header trial call with luz and ink text on the dark header", () => {
    const { container } = render(<Header appUrl={null} />);
    expect(container.querySelector('[data-cta="header"]')).toHaveClass("bg-luz", "text-ink-950");
  });
});
