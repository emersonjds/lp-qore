"use client";

import type { PointerEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SpotlightCardProps {
  children: ReactNode;
  tone: "light" | "dark";
  className?: string;
}

const SPOTLIGHT = {
  dark: "bg-[radial-gradient(420px_circle_at_var(--spot-x)_var(--spot-y),rgb(52_211_153/0.12),transparent_45%)]",
  light:
    "bg-[radial-gradient(420px_circle_at_var(--spot-x)_var(--spot-y),rgb(4_120_87/0.06),transparent_45%)]",
} as const;

export const SpotlightCard = ({ children, tone, className }: SpotlightCardProps) => {
  const follow = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    const height = box.height || 1;
    const width = box.width || 1;
    event.currentTarget.style.setProperty("--spot-x", `${x}px`);
    event.currentTarget.style.setProperty("--spot-y", `${y}px`);
    event.currentTarget.style.setProperty("--tilt-x", `${((y / height - 0.5) * -6).toFixed(2)}deg`);
    event.currentTarget.style.setProperty("--tilt-y", `${((x / width - 0.5) * 6).toFixed(2)}deg`);
  };

  const reset = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty("--tilt-x", "0deg");
    event.currentTarget.style.setProperty("--tilt-y", "0deg");
  };

  return (
    <article
      onPointerMove={follow}
      onPointerLeave={reset}
      className={cn("spotlight-card group relative", className)}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover:opacity-100",
          SPOTLIGHT[tone]
        )}
      />
      {children}
    </article>
  );
};
