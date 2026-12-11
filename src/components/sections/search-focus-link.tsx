"use client";

import type { MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { SEARCH_FIELD_ID } from "@/config/navigation";
import { prefersReducedMotion } from "@/lib/motion-preferences";

interface SearchFocusLinkProps {
  label: string;
  variant?: "default" | "outline";
  cta?: string;
}

export const SearchFocusLink = ({
  label,
  variant = "default",
  cta = "end-primary",
}: SearchFocusLinkProps) => {
  const focusSearch = (event: MouseEvent<HTMLAnchorElement>) => {
    const field = document.getElementById(SEARCH_FIELD_ID);
    if (!field) return;
    event.preventDefault();
    field.scrollIntoView?.({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "center",
    });
    field.focus({ preventScroll: true });
  };

  return (
    <Button asChild size="lg" variant={variant}>
      <a href={`#${SEARCH_FIELD_ID}`} data-cta={cta} onClick={focusSearch}>
        {label}
      </a>
    </Button>
  );
};
