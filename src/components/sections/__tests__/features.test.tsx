import { act, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { featureTabs } from "@/config/features";
import { IntersectionObserverMock } from "@/test-utils/browser-mocks";
import { FORBIDDEN_TERMS } from "../../../../tests/forbidden-terms";
import { Features } from "../features";

const renderStory = () => {
  const { container } = render(<Features />);
  const steps = [...container.querySelectorAll<HTMLElement>("[data-story-step]")];
  const window = container.querySelector<HTMLElement>("[data-story-window]");
  const pinnedScreens = [...(window?.querySelectorAll<HTMLElement>("[data-story-screen]") ?? [])];
  return { container, steps, window, pinnedScreens };
};

describe("Features", () => {
  it("tells the product story in six steps with short labels, each with its own screen", () => {
    const { steps, pinnedScreens } = renderStory();
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Do edital à proposta, sem planilha no meio"
    );
    expect(steps).toHaveLength(6);
    expect(pinnedScreens).toHaveLength(6);
    expect(steps.map((step) => step.querySelector("[data-story-label]")?.textContent)).toEqual([
      "01 · Radar",
      "02 · Resumo",
      "03 · Checklist",
      "04 · Prazos",
      "05 · Proposta",
      "06 · Equipe",
    ]);
    steps.forEach((step, index) => {
      const feature = featureTabs[index];
      expect(within(step).getByRole("heading", { level: 3 })).toHaveTextContent(
        feature?.title ?? "missing"
      );
      expect(step).toHaveTextContent(feature?.description ?? "missing");
      expect(step.querySelectorAll("[data-story-bullets] li")).toHaveLength(3);
      expect(step.querySelectorAll("figure")).toHaveLength(1);
      expect(pinnedScreens[index]?.querySelectorAll("figure")).toHaveLength(1);
    });
  });

  it("pins the screen only from 1024 px up, never below", () => {
    const { container, window } = renderStory();
    expect(window?.className).toContain("lg:sticky");
    const bareSticky = [...container.querySelectorAll("*")].filter((node) =>
      node.classList.contains("sticky")
    );
    expect(bareSticky).toEqual([]);
  });

  it("swaps the pinned screen when a step reaches the middle of the viewport", () => {
    const { steps, pinnedScreens } = renderStory();
    expect(pinnedScreens[0]).toHaveAttribute("data-active");
    expect(
      [...IntersectionObserverMock.instances].some(
        (observer) => observer.rootMargin === "-45% 0px -45% 0px"
      )
    ).toBe(true);

    act(() => IntersectionObserverMock.trigger(steps[3] as Element, true));

    expect(pinnedScreens[3]).toHaveAttribute("data-active");
    expect(steps[3]).toHaveAttribute("data-active");
    expect(pinnedScreens[0]).not.toHaveAttribute("data-active");
    expect(pinnedScreens[0]).toHaveAttribute("inert");
  });

  it("keeps the aderência note on the radar step and the source on the AI summary", () => {
    const { steps } = renderStory();
    expect(steps[0]).toHaveTextContent("Não é chance de vencer");
    expect(steps[1]).toHaveTextContent(/gerado por IA/);
    expect(steps[1]).toHaveTextContent("Fonte:");
    expect(steps[1]?.querySelector("time")).toHaveAttribute("datetime", "2026-12-10");
  });

  it("shows simulated screens without example markers or placeholder names", () => {
    const { container } = renderStory();
    const text = container.textContent?.toLowerCase() ?? "";
    FORBIDDEN_TERMS.forEach((term) => expect(text).not.toContain(term.toLowerCase()));
    expect(text).not.toContain("exemplo");
    expect(text).not.toContain("fictíc");
  });
});
