import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { SearchVariantToggle } from "../search-variant-toggle";

const STORAGE_KEY = "qore:hero-search-variant";

const renderWithHero = () =>
  render(
    <>
      <section data-search-variant="a" data-testid="hero" />
      <SearchVariantToggle />
    </>
  );

describe("SearchVariantToggle", () => {
  afterEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, "", "/");
  });

  it("applies ?versao=b to the hero and remembers it", () => {
    window.history.replaceState(null, "", "/?versao=b");
    renderWithHero();
    expect(screen.getByTestId("hero")).toHaveAttribute("data-search-variant", "b");
    expect(screen.getByRole("radio", { name: "Versão B" })).toBeChecked();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("b");
  });

  it("restores the remembered version when the URL names none", () => {
    window.localStorage.setItem(STORAGE_KEY, "b");
    renderWithHero();
    expect(screen.getByTestId("hero")).toHaveAttribute("data-search-variant", "b");
  });

  it("ignores an unknown ?versao and keeps version A", () => {
    window.history.replaceState(null, "", "/?versao=z");
    renderWithHero();
    expect(screen.getByTestId("hero")).toHaveAttribute("data-search-variant", "a");
    expect(screen.getByRole("radio", { name: "Versão A" })).toBeChecked();
  });

  it("switches the hero when the owner picks the other version", async () => {
    renderWithHero();
    await userEvent.click(screen.getByRole("radio", { name: "Versão B" }));
    expect(screen.getByTestId("hero")).toHaveAttribute("data-search-variant", "b");
    expect(screen.getByTestId("hero")).toHaveAttribute("data-tone", "light");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("b");
    await userEvent.click(screen.getByRole("radio", { name: "Versão A" }));
    expect(screen.getByTestId("hero")).toHaveAttribute("data-search-variant", "a");
    expect(screen.getByTestId("hero")).toHaveAttribute("data-tone", "dark");
  });
});
