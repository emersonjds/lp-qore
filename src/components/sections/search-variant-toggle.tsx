"use client";

import { useEffect, useState } from "react";
import { heroContent } from "@/config/home-content";

type SearchVariant = (typeof heroContent.searchVariants.options)[number]["value"];

const STORAGE_KEY = "qore:hero-search-variant";
const VARIANTS = heroContent.searchVariants.options.map((option) => option.value);

const asVariant = (value: string | null): SearchVariant | null =>
  VARIANTS.find((variant) => variant === value) ?? null;

const applyVariant = (variant: SearchVariant) => {
  document.querySelectorAll<HTMLElement>("[data-search-variant]").forEach((hero) => {
    hero.setAttribute("data-search-variant", variant);
    hero.setAttribute("data-tone", variant === "b" ? "light" : "dark");
  });
  window.localStorage.setItem(STORAGE_KEY, variant);
};

export const SearchVariantToggle = () => {
  const [variant, setVariant] = useState<SearchVariant>("a");

  useEffect(() => {
    const chosen =
      asVariant(new URLSearchParams(window.location.search).get("versao")) ??
      asVariant(window.localStorage.getItem(STORAGE_KEY)) ??
      "a";
    setVariant(chosen);
    applyVariant(chosen);
  }, []);

  const choose = (next: SearchVariant) => {
    setVariant(next);
    applyVariant(next);
  };

  return (
    <fieldset
      data-tone="dark"
      className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 z-40 flex -translate-x-1/2 gap-1 rounded-full border border-ink-line bg-ink-900/90 p-1 shadow-elevated backdrop-blur md:top-20 md:bottom-auto"
    >
      <legend className="sr-only">{heroContent.searchVariants.legend}</legend>
      {heroContent.searchVariants.options.map((option) => (
        <label
          key={option.value}
          className="relative flex min-h-11 min-w-11 cursor-pointer items-center rounded-full px-4 text-label-md whitespace-nowrap text-snow-muted has-checked:bg-luz has-checked:text-ink-950 has-focus-visible:shadow-[0_0_0_2px_var(--color-ink-950),0_0_0_4px_var(--color-luz)]"
        >
          <input
            type="radio"
            name="hero-search-variant"
            value={option.value}
            checked={variant === option.value}
            onChange={() => choose(option.value)}
            className="absolute inset-0 cursor-pointer appearance-none rounded-full text-base opacity-0"
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
};
