import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  id: string;
  eyebrow: string;
  title: ReactNode;
  lead?: string;
  align?: "center" | "start";
  tone?: "light" | "dark";
  className?: string;
}

export const SectionHeader = ({
  id,
  eyebrow,
  title,
  lead,
  align = "start",
  tone = "light",
  className,
}: SectionHeaderProps) => {
  const isDark = tone === "dark";
  const isCentered = align === "center";
  return (
    <div className={cn("mb-12 md:mb-16", isCentered && "mx-auto max-w-3xl text-center", className)}>
      <p
        className={cn(
          "inline-flex items-center gap-2 text-eyebrow uppercase",
          isDark ? "text-luz-soft" : "text-primary"
        )}
      >
        <span
          aria-hidden="true"
          className={cn("size-1.5 rounded-full", isDark ? "bg-luz shadow-glow" : "bg-primary")}
        />
        {eyebrow}
      </p>
      <h2
        id={id}
        className={cn(
          "mt-4 font-display text-display-2 text-balance",
          isDark ? "text-snow" : "text-foreground"
        )}
      >
        {title}
      </h2>
      {lead && (
        <p
          className={cn(
            "mt-5 max-w-2xl text-body-xl text-pretty",
            isCentered && "mx-auto",
            isDark ? "text-snow-muted" : "text-muted-foreground"
          )}
        >
          {lead}
        </p>
      )}
    </div>
  );
};
