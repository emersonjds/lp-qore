import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { REDUCED_MOTION_QUERY } from "@/lib/motion-preferences";
import { IntersectionObserverMock, installMatchMediaMock } from "@/test-utils/browser-mocks";
import { PhoneCarousel } from "../phone-carousel";

const SCREEN_NAMES = ["Radar", "Scanner", "Assinatura", "Prazos"] as const;

const renderCarousel = () => {
  render(
    <PhoneCarousel screenNames={SCREEN_NAMES}>
      {SCREEN_NAMES.map((name) => (
        <p key={name}>{name}</p>
      ))}
    </PhoneCarousel>
  );
  return screen.getByRole("group", { name: "Telas do aplicativo da Qore" });
};

const currentScreen = () =>
  screen
    .getAllByRole("button", { name: /^Mostrar tela/ })
    .findIndex((dot) => dot.getAttribute("aria-current") === "true") + 1;

const advance = (milliseconds: number) => act(() => vi.advanceTimersByTime(milliseconds));

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("PhoneCarousel", () => {
  it("labels each screen as a slide and shows only the first one at start", () => {
    renderCarousel();
    expect(screen.getByRole("group", { name: "Tela 1 de 4: Radar" })).not.toHaveAttribute(
      "aria-hidden"
    );
    expect(
      screen
        .getAllByRole("group", { hidden: true })
        .filter((slide) => slide.getAttribute("aria-hidden") === "true")
        .map((slide) => slide.getAttribute("aria-label"))
    ).toEqual(["Tela 2 de 4: Scanner", "Tela 3 de 4: Assinatura", "Tela 4 de 4: Prazos"]);
    expect(screen.getAllByRole("button", { name: /^Mostrar tela/ })).toHaveLength(4);
    expect(currentScreen()).toBe(1);
  });

  it("advances every 4 s only once the phone is near the viewport", () => {
    const carousel = renderCarousel();
    advance(8000);
    expect(currentScreen()).toBe(1);
    act(() => IntersectionObserverMock.trigger(carousel, true));
    advance(3999);
    expect(currentScreen()).toBe(1);
    advance(1);
    expect(currentScreen()).toBe(2);
    advance(12000);
    expect(currentScreen()).toBe(1);
  });

  it("pauses while hovered or focused and resumes afterwards", () => {
    const carousel = renderCarousel();
    act(() => IntersectionObserverMock.trigger(carousel, true));
    fireEvent.mouseEnter(carousel);
    advance(8000);
    expect(currentScreen()).toBe(1);
    fireEvent.mouseLeave(carousel);
    advance(4000);
    expect(currentScreen()).toBe(2);
    act(() => screen.getByRole("button", { name: "Mostrar tela 1: Radar" }).focus());
    advance(8000);
    expect(currentScreen()).toBe(2);
    act(() => screen.getByRole("button", { name: "Mostrar tela 1: Radar" }).blur());
    advance(4000);
    expect(currentScreen()).toBe(3);
  });

  it("keeps the first screen static under reduced motion", () => {
    installMatchMediaMock([REDUCED_MOTION_QUERY]);
    const carousel = renderCarousel();
    act(() => IntersectionObserverMock.trigger(carousel, true));
    advance(12000);
    expect(currentScreen()).toBe(1);
  });

  it("jumps to a screen from its dot and stops rotating", () => {
    const carousel = renderCarousel();
    act(() => IntersectionObserverMock.trigger(carousel, true));
    fireEvent.click(screen.getByRole("button", { name: "Mostrar tela 3: Assinatura" }));
    expect(currentScreen()).toBe(3);
    expect(screen.getByRole("group", { name: "Tela 3 de 4: Assinatura" })).toBeInTheDocument();
    advance(12000);
    expect(currentScreen()).toBe(3);
  });

  it("moves with the arrow, Home and End keys, wrapping at the ends", () => {
    const carousel = renderCarousel();
    fireEvent.keyDown(carousel, { key: "ArrowLeft" });
    expect(currentScreen()).toBe(4);
    fireEvent.keyDown(carousel, { key: "ArrowRight" });
    expect(currentScreen()).toBe(1);
    fireEvent.keyDown(carousel, { key: "End" });
    expect(currentScreen()).toBe(4);
    fireEvent.keyDown(carousel, { key: "Home" });
    expect(currentScreen()).toBe(1);
    fireEvent.keyDown(carousel, { key: "Enter" });
    expect(currentScreen()).toBe(1);
  });

  it("follows a horizontal swipe and ignores a short drag", () => {
    const carousel = renderCarousel();
    fireEvent.touchStart(carousel, { touches: [{ clientX: 200 }] });
    fireEvent.touchEnd(carousel, { changedTouches: [{ clientX: 190 }] });
    expect(currentScreen()).toBe(1);
    fireEvent.touchStart(carousel, { touches: [{ clientX: 200 }] });
    fireEvent.touchEnd(carousel, { changedTouches: [{ clientX: 120 }] });
    expect(currentScreen()).toBe(2);
    fireEvent.touchStart(carousel, { touches: [{ clientX: 100 }] });
    fireEvent.touchEnd(carousel, { changedTouches: [{ clientX: 200 }] });
    expect(currentScreen()).toBe(1);
  });
});
