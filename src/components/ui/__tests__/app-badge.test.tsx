import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppBadge } from "../app-badge";

describe("AppBadge", () => {
  it.each([
    ["appStore", "App Store, em breve", "App Store"],
    ["googlePlay", "Google Play, em breve", "Google Play"],
  ] as const)("announces %s as coming soon without being a link", (store, label, name) => {
    const { container } = render(<AppBadge store={store} />);
    const badge = screen.getByRole("img", { name: label });
    expect(badge).toHaveTextContent("Em breve");
    expect(badge).toHaveTextContent(name);
    expect(badge).toHaveClass("bg-ink-950", "cursor-default");
    expect(badge.className).not.toMatch(/dashed|opacity/);
    expect(container.querySelector("a, button")).toBeNull();
  });

  it("lightens the surface on dark footers with the inverse tone", () => {
    render(<AppBadge store="appStore" tone="inverse" />);
    const badge = screen.getByRole("img", { name: "App Store, em breve" });
    expect(badge).toHaveClass("bg-white/10");
    expect(badge).not.toHaveClass("bg-ink-950");
  });
});
