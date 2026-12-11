import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppBadge } from "../app-badge";

const storeLinks = vi.hoisted(() => ({ ios: "", android: "" }));

vi.mock("@/config/app-showcase", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/config/app-showcase")>();
  return { appShowcaseContent: { ...original.appShowcaseContent, storeLinks } };
});

afterEach(() => {
  storeLinks.ios = "";
  storeLinks.android = "";
});

describe("AppBadge", () => {
  it.each([
    ["appStore", "Baixe na App Store"],
    ["googlePlay", "Disponível no Google Play"],
  ] as const)("opens the trial dialog from %s while the store link is empty", (store, name) => {
    const { container } = render(<AppBadge store={store} />);
    const badge = screen.getByRole("button", { name });
    expect(badge).toHaveAttribute("data-cta", "app");
    expect(badge).toHaveAttribute("aria-haspopup", "dialog");
    expect(badge).toHaveClass("bg-black", "h-12");
    expect(container.textContent).not.toMatch(/em breve/i);
    expect(container.querySelector("a")).toBeNull();
  });

  it.each([
    ["appStore", "ios", "https://apps.apple.com/br/app/qore/id1", /Baixe na App Store/],
    [
      "googlePlay",
      "android",
      "https://play.google.com/store/apps/details?id=br.com.qore",
      /Disponível no Google Play/,
    ],
  ] as const)("links %s to its store in a new tab once the URL exists", (store, key, url, name) => {
    storeLinks[key] = url;
    render(<AppBadge store={store} />);
    const link = screen.getByRole("link", { name });
    expect(link).toHaveAttribute("href", url);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveTextContent("abre em nova aba");
    expect(screen.queryByRole("button")).toBeNull();
  });
});
